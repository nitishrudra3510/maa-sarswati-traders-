import { randomUUID } from "node:crypto";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Keys may already be in the environment (CI).
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
test.skip(!url || !secret, "Supabase keys are not set");
const admin = () => createClient(url!, secret!, { auth: { persistSession: false } });

const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");
const newPhone = () => `9${digits(9)}`;
const randomIp = () => `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;

// Every test enquiry is named TEST and is deleted again after the test.
const made = new Set<string>();
test.afterEach(async () => {
  if (made.size) await admin().from("enquiries").delete().eq("full_name", "TEST").in("phone", [...made]);
  made.clear();
});

const item = { slug: "wheat", name: "Wheat", nameHi: "गेहूं", units: ["quintal", "kg", "tonne"], quantity: 2, unit: "quintal" };
const draftFor = (phone: string, requestId: string) => ({
  requestId, step: 3, buyer: "home", fullName: "TEST", phone, email: "", businessName: "", city: "Nawada", state: "Bihar", neededBy: "", note: "",
});

/** Start with a finished form on the Review step, so a test can press Send at once. */
async function seed(context: BrowserContext, phone: string, requestId = randomUUID()) {
  made.add(`+91${phone}`);
  await context.addInitScript(
    ([i, d]) => {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("ms-list-v1", JSON.stringify([i]));
      localStorage.setItem("ms-quote-draft-v1", JSON.stringify(d));
    },
    [item, draftFor(phone, requestId)] as const,
  );
}

/** Same as seed, for a page that is already open: used when a test sends again and again. */
async function seedNow(page: Page, phone: string) {
  made.add(`+91${phone}`);
  await page.goto("/quote");
  await page.evaluate(([i, d]) => {
    localStorage.setItem("ms-list-v1", JSON.stringify([i]));
    localStorage.setItem("ms-quote-draft-v1", JSON.stringify(d));
  }, [item, draftFor(phone, randomUUID())] as const);
  await page.reload();
}

const send = (page: Page) => page.getByRole("button", { name: "Send my request" }).click();
const rowsFor = async (phone: string) => (await admin().from("enquiries").select("ref, full_name, phone, enquiry_items(product_name, quantity, unit)").eq("phone", `+91${phone}`)).data ?? [];

test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": randomIp() });
});

test("add to list, fill all 4 steps, refresh keeps the data, real MS number is shown", async ({ page }) => {
  const phone = newPhone();
  made.add(`+91${phone}`);
  await page.goto("/products/wheat");
  await page.getByRole("button", { name: "Add Wheat to your list" }).click();
  await expect(page.getByRole("link", { name: /My list/ }).first()).toContainText("1");
  await page.getByRole("link", { name: /My list/ }).first().click();

  await expect(page).toHaveURL(/\/quote$/);
  await page.getByLabel("Quantity").fill("3");
  await expect(page.getByLabel("Unit")).toContainText("Quintal"); // units come from the database
  await page.getByLabel("Unit").selectOption("kg");
  await page.getByRole("button", { name: /Next/ }).click();

  // Contact: errors beside each field
  await page.getByRole("button", { name: /Next/ }).click();
  await expect(page.getByText("Choose business or home")).toBeVisible();
  await expect(page.getByText("Enter your name")).toBeVisible();
  await expect(page.getByText("Enter your mobile number")).toBeVisible();
  await page.getByLabel("A home buyer").check();
  await page.getByLabel("Your name").fill("TEST");
  await page.getByLabel("Mobile number").fill(`${phone.slice(0, 5)} ${phone.slice(5)}`);
  await page.getByRole("button", { name: /Next/ }).click();

  await page.getByLabel("City or village").fill("Nawada");
  await page.getByLabel("State").fill("Bihar");
  await page.getByLabel("Note (optional)").fill("TEST note");

  await page.reload(); // everything is kept after a refresh
  await expect(page.getByLabel("City or village")).toHaveValue("Nawada");
  await expect(page.getByLabel("Note (optional)")).toHaveValue("TEST note");
  await page.getByRole("button", { name: /Next/ }).click();

  await expect(page.getByText("Wheat: 3 Kg")).toBeVisible();
  await send(page);
  const ref = await page.getByTestId("enquiry-ref").textContent();
  expect(ref).toMatch(/^MS-\d+$/);

  const rows = await rowsFor(phone);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ ref, full_name: "TEST", phone: `+91${phone}` });
  expect(rows[0]!.enquiry_items).toMatchObject([{ product_name: "Wheat", quantity: 3, unit: "kg" }]);

  // the list is empty now
  await page.goto("/quote");
  await expect(page.getByText("Your list is empty.")).toBeVisible();
  await expect(page.getByRole("link", { name: /My list/ }).first()).toContainText("0");
});

test("a wrong phone number shows an error beside the field and does not move on", async ({ page, context }) => {
  await seed(context, newPhone());
  await page.goto("/quote");
  await page.getByRole("button", { name: "Back" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await page.getByLabel("Mobile number").fill("12345");
  await page.getByRole("button", { name: /Next/ }).click();
  await expect(page.getByText("Enter a 10 digit mobile number")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("heading", { name: /Step 2 of 4/ })).toBeVisible();
});

test("sending the same form twice makes one enquiry", async ({ page, browser, context }) => {
  const phone = newPhone();
  const requestId = randomUUID();
  await seed(context, phone, requestId);
  await page.goto("/quote");
  await send(page);
  const ref = await page.getByTestId("enquiry-ref").textContent();

  const second = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": randomIp() } });
  await seed(second, phone, requestId);
  const page2 = await second.newPage();
  await page2.goto("/quote");
  await send(page2);
  await expect(page2.getByTestId("enquiry-ref")).toHaveText(ref!);
  await second.close();
  expect(await rowsFor(phone)).toHaveLength(1);
});

test("a filled honeypot saves nothing", async ({ page, context }) => {
  const phone = newPhone();
  await seed(context, phone);
  await page.goto("/quote");
  await page.locator('input[name="website"]').evaluate((el: HTMLInputElement) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, "https://spam.example");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await send(page);
  await expect(page.getByText("Thank you. We have your request.")).toBeVisible();
  await expect(page.getByTestId("enquiry-ref")).toHaveCount(0);
  expect(await rowsFor(phone)).toHaveLength(0);
});

test("the 6th request in an hour from one phone is refused, and the list is kept", async ({ page }) => {
  test.setTimeout(90_000);
  const phone = newPhone();
  for (let n = 1; n <= 6; n++) {
    await seedNow(page, phone);
    await send(page);
    if (n <= 5) await expect(page.getByTestId("enquiry-ref")).toBeVisible();
  }
  await expect(page.getByText("Too many requests")).toBeVisible();
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toBeVisible();
  expect(await rowsFor(phone)).toHaveLength(5);
  await page.goto("/quote");
  await expect(page.getByRole("heading", { name: /Step 4 of 4/ })).toBeVisible(); // answers and list kept
});

test("the 21st request in an hour from one network is refused", async ({ browser }) => {
  test.setTimeout(180_000);
  const ip = randomIp();
  const ctx = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip } });
  const page = await ctx.newPage();
  for (let n = 1; n <= 21; n++) {
    await seedNow(page, newPhone());
    await send(page);
    if (n <= 20) await expect(page.getByTestId("enquiry-ref")).toBeVisible();
  }
  await expect(page.getByText("Too many requests")).toBeVisible();
  await ctx.close();
});

test("if saving fails, the list stays and WhatsApp is offered", async ({ page, context }) => {
  const phone = newPhone();
  await seed(context, phone);
  await page.route("**/quote", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await page.goto("/quote");
  await send(page);
  await expect(page.getByText("We could not save your request.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /wa\.me.*Wheat/);
  await expect(page.getByText("Wheat: 2 Quintal")).toBeVisible();
  expect(await rowsFor(phone)).toHaveLength(0);
});
