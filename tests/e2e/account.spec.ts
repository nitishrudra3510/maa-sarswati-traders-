import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Keys may already be in the environment (CI).
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secret = process.env.SUPABASE_SECRET_KEY;
test.skip(!url || !publishable || !secret, "Supabase keys are not set");

const tag = randomBytes(4).toString("hex");
const fakeIp = `10.${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}`;
test.use({ extraHTTPHeaders: { "x-forwarded-for": fakeIp } });

const admin = () => createClient(url!, secret!, { auth: { persistSession: false } });
const phoneNo = () => `9${String(randomInt(0, 1_000_000_000)).padStart(9, "0")}`;

type Person = { id: string; email: string; password: string; phone: string };
const madeEmails = new Set<string>();
const madePhones = new Set<string>();

async function makeUser(label: string, role: "customer" | "staff" = "customer"): Promise<Person> {
  const db = admin();
  const email = `ms-test-acct-${label}-${tag}@example.com`;
  const password = randomBytes(12).toString("base64url") + "aA1!";
  const phone = phoneNo();
  madeEmails.add(email);
  madePhones.add(`+91${phone}`);
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error("Could not create the test user");
  const { error: pe } = await db
    .from("profiles")
    .update({ role, full_name: `TEST ${label} ${tag}`, phone: `+91${phone}`, village: "Nawada", district: "Nawada", state: "Bihar", pin: "805110", account_type: "home" })
    .eq("id", data.user.id);
  if (pe) throw new Error("Could not set up the test profile");
  return { id: data.user.id, email, password, phone };
}

/** Only the enquiries and users these tests made are removed (by their own test phone numbers and emails). */
test.afterAll(async () => {
  const db = admin();
  if (madePhones.size) await db.from("enquiries").delete().in("phone", [...madePhones]);
  for (const email of madeEmails) {
    const { data } = await db.from("profiles").select("id").eq("email", email).maybeSingle();
    if (data) await db.auth.admin.deleteUser(data.id);
  }
});

async function logIn(page: Page, p: Person) {
  await page.goto("/login");
  await page.waitForFunction(() => {
    const form = document.querySelector("main form");
    return !!form && Object.keys(form).some((k) => k.startsWith("__reactFiber"));
  });
  await page.getByLabel("Email").fill(p.email);
  await page.getByLabel("Password", { exact: true }).fill(p.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/account$/, { timeout: 20_000 });
}

const item = { slug: "wheat", name: "Wheat", nameHi: "गेहूं", units: ["quintal", "kg", "tonne"], quantity: 3, unit: "quintal" };

test.describe.serial("customer account", () => {
  let a: Person;
  let b: Person;
  let staff: Person;
  let enquiryId = "";
  let ref = "";

  test.beforeAll(async () => {
    a = await makeUser("a");
    b = await makeUser("b");
    staff = await makeUser("staff", "staff");
  });

  test("a visitor is sent to log in", async ({ page }) => {
    for (const path of ["/account", "/account/enquiries", "/account/profile", `/account/enquiries/${randomUUID()}`]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login\?next=/);
    }
  });

  test("a logged-in quote is filled in from the account and shows in My account", async ({ page }) => {
    await logIn(page, a);
    await page.goto("/quote");
    await page.evaluate((i) => localStorage.setItem("ms-list-v1", JSON.stringify([i])), item);
    await page.reload();
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByLabel("Your name")).toHaveValue(`TEST a ${tag}`);
    await expect(page.getByLabel("Mobile number")).toHaveValue(`+91${a.phone}`);
    await expect(page.getByLabel("Email (optional)")).toHaveValue(a.email);
    await expect(page.getByRole("radio", { name: /A home buyer/ })).toBeChecked();
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByLabel("City or village")).toHaveValue("Nawada");
    await expect(page.getByLabel("State")).toHaveValue("Bihar");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "Send my request" }).click();
    ref = (await page.getByTestId("enquiry-ref").textContent()) ?? "";
    expect(ref).toMatch(/^MS-\d+$/);

    // saved with this person's id, taken from the session
    const { data } = await admin().from("enquiries").select("id, customer_id").eq("ref", ref).single();
    expect(data?.customer_id).toBe(a.id);
    enquiryId = data!.id;

    await page.getByRole("link", { name: "See it in my account" }).click();
    await expect(page.getByRole("link", { name: ref })).toBeVisible();
    await page.goto("/account");
    await expect(page.getByRole("heading", { name: "Latest enquiries" })).toBeVisible();
    await expect(page.getByRole("link", { name: ref })).toBeVisible();
  });

  test("the detail page shows the request but never staff notes, assigned staff or call-again dates", async ({ page }) => {
    const db = admin();
    const note = `PRIVATE-NOTE-${tag}`;
    await db.from("enquiry_notes").insert({ enquiry_id: enquiryId, author_id: staff.id, body: note });
    await db.from("enquiries").update({ assigned_to: staff.id, call_again_on: "2031-05-17", status: "quotation_sent" }).eq("id", enquiryId);

    await logIn(page, a);
    await page.goto(`/account/enquiries/${enquiryId}`);
    await expect(page.getByRole("heading", { name: `Enquiry ${ref}` })).toBeVisible();
    await expect(page.getByText("Quote sent")).toBeVisible();
    await expect(page.getByText("Wheat")).toBeVisible();
    const html = await page.content();
    for (const hidden of [note, staff.email, `TEST staff ${tag}`, "2031", "17 May", /call again/i, /assigned/i]) {
      expect(html).not.toMatch(hidden instanceof RegExp ? hidden : new RegExp(hidden.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    }
    // the same in the list
    await page.goto("/account/enquiries");
    await expect(page.getByText("Quote sent")).toBeVisible();
    expect(await page.content()).not.toContain(note);
  });

  test("Ask again puts the products into a new quote", async ({ page }) => {
    await logIn(page, a);
    await page.goto(`/account/enquiries/${enquiryId}`);
    await page.getByRole("button", { name: "Ask again" }).click();
    await expect(page).toHaveURL(/\/quote$/);
    await expect(page.getByLabel("Quantity")).toHaveValue("3");
    await expect(page.getByText("Wheat", { exact: false }).first()).toBeVisible();
  });

  test("another customer cannot open the enquiry, page or database", async ({ page }) => {
    await logIn(page, b);
    await page.goto(`/account/enquiries/${enquiryId}`);
    await expect(page.getByRole("heading", { name: "We cannot find this enquiry" })).toBeVisible();
    const html = await page.content();
    expect(html).not.toContain(ref);
    expect(html).not.toContain("Wheat");

    await page.goto("/account/enquiries");
    await expect(page.getByText("You have not sent a quote request yet.")).toBeVisible();

    // and the database itself refuses, with this customer's own key
    const own = createClient(url!, publishable!, { auth: { persistSession: false } });
    await expect(async () => {
      const { error: se } = await own.auth.signInWithPassword({ email: b.email, password: b.password });
      expect(se).toBeNull();
    }).toPass({ timeout: 20_000 });
    const rows = await own.from("enquiries").select("id").eq("id", enquiryId);
    expect(rows.data ?? []).toHaveLength(0);
    const items = await own.from("enquiry_items").select("id").eq("enquiry_id", enquiryId);
    expect(items.data ?? []).toHaveLength(0);
    const notes = await own.from("enquiry_notes").select("id").eq("enquiry_id", enquiryId);
    expect(notes.data ?? []).toHaveLength(0);
  });

  test("a guest quote still works and has no customer", async ({ page }) => {
    const phone = phoneNo();
    madePhones.add(`+91${phone}`);
    await page.goto("/quote");
    await page.evaluate(
      ([i, d]) => {
        localStorage.setItem("ms-list-v1", JSON.stringify([i]));
        localStorage.setItem("ms-quote-draft-v1", JSON.stringify(d));
      },
      [item, { requestId: randomUUID(), step: 3, buyer: "home", fullName: "TEST guest", phone, email: "", businessName: "", city: "Nawada", state: "Bihar", neededBy: "", note: "" }] as const,
    );
    await page.reload();
    await page.getByRole("button", { name: "Send my request" }).click();
    const r = (await page.getByTestId("enquiry-ref").textContent()) ?? "";
    await expect(page.getByRole("link", { name: "See it in my account" })).toHaveCount(0);
    const { data } = await admin().from("enquiries").select("customer_id").eq("ref", r).single();
    expect(data?.customer_id).toBeNull();
  });

  test("profile: save details, refuse bad ones, change password", async ({ page }) => {
    await logIn(page, a);
    await page.goto("/account/profile");
    await expect(page.getByLabel("Mobile number")).toHaveAttribute("readonly", "");

    await page.getByLabel("PIN code").fill("12");
    await page.getByLabel("Village or city").fill("Hisua");
    await page.getByRole("button", { name: "Save my details" }).click();
    await expect(page.getByText("Enter a 6 digit PIN code")).toBeVisible();
    // the box keeps what was typed
    await expect(page.getByLabel("Village or city")).toHaveValue("Hisua");
    await page.getByLabel("PIN code").fill("805103");
    await page.getByRole("button", { name: "Save my details" }).click();
    await expect(page.getByText("Your details are saved.")).toBeVisible();
    const { data } = await admin().from("profiles").select("village, pin, role, phone").eq("id", a.id).single();
    expect(data).toMatchObject({ village: "Hisua", pin: "805103", role: "customer", phone: `+91${a.phone}` });

    // wrong current password
    await page.getByLabel("Current password").fill("not-the-password");
    await page.getByLabel("New password", { exact: true }).fill("Another-pass-123");
    await page.getByLabel("New password again").fill("Another-pass-123");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText("The current password is not correct.")).toBeVisible();

    const next = `Fresh-${randomBytes(6).toString("hex")}`;
    await page.getByLabel("Current password").fill(a.password);
    await page.getByLabel("New password", { exact: true }).fill(next);
    await page.getByLabel("New password again").fill(next + "x");
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText("The two passwords are not the same")).toBeVisible();
    await page.getByLabel("New password again").fill(next);
    await page.getByRole("button", { name: "Change password" }).click();
    await expect(page.getByText("Your password is changed.")).toBeVisible();

    const probe = createClient(url!, publishable!, { auth: { persistSession: false } });
    expect((await probe.auth.signInWithPassword({ email: a.email, password: a.password })).error).not.toBeNull();
    expect((await probe.auth.signInWithPassword({ email: a.email, password: next })).error).toBeNull();
  });
});

test.describe("company pages", () => {
  for (const [path, heading] of [["/about", "About us"], ["/contact", "Contact us"], ["/privacy", "Privacy"], ["/terms", "Terms of use"]] as const) {
    test(`${path} opens, has no sideways scroll and is in the footer`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await expect(page.getByRole("navigation", { name: "Company" }).getByRole("link", { name: new RegExp(`^${heading}`) })).toBeVisible();
      // no unfinished [SQUARE BRACKET] text on a live page
      expect(await page.locator("main").innerText()).not.toMatch(/\[[A-Z ]{3,}\]/);
    });
  }

  test("the sitemap lists them", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/about", "/contact", "/privacy", "/terms"]) expect(xml).toContain(p);
    expect(xml).not.toContain("/account");
  });
});
