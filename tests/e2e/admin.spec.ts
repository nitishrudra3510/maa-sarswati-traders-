import { randomBytes, randomInt } from "node:crypto";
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

const WRONG = "The email or password is not correct.";
const tag = randomBytes(4).toString("hex");
// Each test process uses its own IP, so the sign-in limit of one run never blocks another.
const fakeIp = `10.${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}`;
test.use({ extraHTTPHeaders: { "x-forwarded-for": fakeIp } });

const admin = () => createClient(url!, secret!, { auth: { persistSession: false } });
const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

type TestUser = { id: string; email: string; password: string; name: string };

async function makeUser(kind: "staff" | "customer"): Promise<TestUser> {
  const db = admin();
  const email = `ms-test-${kind}-${tag}@example.com`;
  const password = randomBytes(12).toString("base64url") + "aA1!";
  const name = `TEST ${kind} ${tag}`;
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error("Could not create the test user");
  const { error: pe } = await db.from("profiles").update({ role: kind, full_name: name }).eq("id", data.user.id);
  if (pe) throw new Error("Could not set the test user's role");
  return { id: data.user.id, email, password, name };
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test.describe.serial("admin", () => {
  test.skip(!url || !publishable || !secret, "Supabase keys are not set");

  let staff: TestUser;
  let customer: TestUser;
  let enquiry: { id: string; ref: string; name: string; phone: string };

  test.beforeAll(async () => {
    staff = await makeUser("staff");
    customer = await makeUser("customer");
    const phone = `+919${String(randomInt(0, 1_000_000_000)).padStart(9, "0")}`;
    const name = `TEST Admin ${tag}`;
    const { data, error } = await admin()
      .from("enquiries")
      .insert({ buyer: "home", full_name: name, phone, city: "Nawada", state: "Bihar", message: "Admin test enquiry" })
      .select("id, ref")
      .single();
    if (error || !data) throw new Error("Could not create the test enquiry");
    await admin().from("enquiry_items").insert({ enquiry_id: data.id, product_name: "TEST wheat", quantity: 5, unit: "quintal" });
    enquiry = { id: data.id, ref: data.ref, name, phone };
  });

  // Removes only the rows this run made. The owner's account and TEST enquiry are never touched.
  test.afterAll(async () => {
    const db = admin();
    if (enquiry) {
      await db.from("change_log").delete().eq("table_name", "enquiries").eq("row_id", enquiry.id);
      await db.from("enquiries").delete().eq("id", enquiry.id);
    }
    for (const u of [staff, customer]) {
      if (!u) continue;
      await db.from("change_log").delete().eq("table_name", "profiles").eq("row_id", u.id);
      await db.auth.admin.deleteUser(u.id);
    }
  });

  test("a visitor is sent to the login page from every admin page", async ({ page }) => {
    for (const path of ["/admin", "/admin/enquiries", `/admin/enquiries/${enquiry.id}`]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/login$/);
      await expect(page.getByRole("heading", { name: "Staff sign in" })).toBeVisible();
    }
    // The login page has no signup link and is kept out of search engines.
    await expect(page.getByRole("link", { name: /sign ?up|register|create account/i })).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const res = await page.request.get("/admin/login");
    expect(res.headers()["x-robots-tag"]).toContain("noindex");
    const body = await (await page.request.get(`/admin/enquiries/${enquiry.id}`, { maxRedirects: 0 })).text();
    expect(body).not.toContain(enquiry.name);
  });

  test("wrong email and wrong password show the same message", async ({ page }) => {
    await signIn(page, `nobody-${tag}@example.com`, "not-the-password-1");
    await expect(page.locator("main").getByRole("alert")).toHaveText(WRONG);
    await signIn(page, staff.email, "not-the-password-2");
    await expect(page.locator("main").getByRole("alert")).toHaveText(WRONG);
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("a customer cannot sign in to admin and gets no staff data", async ({ page }) => {
    await signIn(page, customer.email, customer.password);
    await expect(page.locator("main").getByRole("alert")).toHaveText(WRONG);
    await page.goto("/admin/enquiries");
    await expect(page).toHaveURL(/\/admin\/login$/);

    // Even with a valid customer session, the database refuses enquiries, history and edits.
    const client = createClient(url!, publishable!, { auth: { persistSession: false } });
    const { error } = await client.auth.signInWithPassword({ email: customer.email, password: customer.password });
    expect(error).toBeNull();
    const read = await client.from("enquiries").select("id").eq("id", enquiry.id);
    expect(read.data ?? []).toHaveLength(0);
    const log = await client.from("change_log").select("id");
    expect(log.data ?? []).toHaveLength(0);
    const edit = await client.from("enquiries").update({ status: "closed" }).eq("id", enquiry.id).select("id");
    expect(edit.data ?? []).toHaveLength(0);
    const note = await client.from("enquiry_notes").insert({ enquiry_id: enquiry.id, body: "should not save" });
    expect(note.error).not.toBeNull();
    const { data } = await admin().from("enquiries").select("status").eq("id", enquiry.id).single();
    expect(data?.status).toBe("new");
  });

  test("staff find, open and change an enquiry, and the change shows in history", async ({ page, playwright, baseURL }) => {
    await signIn(page, staff.email, staff.password);
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    for (const label of ["New", "Contacted", "Quotation sent", "Converted", "Closed"]) {
      await expect(page.getByRole("list").filter({ hasText: label }).first()).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: "Latest 10 enquiries" })).toBeVisible();
    await expect(page.getByRole("link", { name: "MS admin" })).toHaveCount(0);

    // Search by number, by name, by phone; filter by status and date. All of it is in the URL.
    const list = (qs: string) => page.goto(`/admin/enquiries?${qs}`);
    const row = page.getByRole("link", { name: enquiry.ref, exact: true });
    await list(`q=${encodeURIComponent(enquiry.ref)}`);
    await expect(row.first()).toBeVisible();
    await list(`q=${encodeURIComponent(enquiry.ref.toLowerCase().replace("-", " "))}`);
    await expect(row.first()).toBeVisible();
    await list(`q=${encodeURIComponent(enquiry.name)}`);
    await expect(row.first()).toBeVisible();
    await list(`q=${enquiry.phone.slice(-7)}`);
    await expect(row.first()).toBeVisible();
    await list(`q=${encodeURIComponent(enquiry.ref)}&status=new&from=${today}&to=${today}`);
    await expect(row.first()).toBeVisible();
    await list(`q=${encodeURIComponent(enquiry.ref)}&status=closed`);
    await expect(row).toHaveCount(0);
    await expect(page.getByText("No enquiry matches")).toBeVisible();
    await list(`q=${encodeURIComponent(enquiry.ref)}&from=2000-01-01&to=2000-01-02`);
    await expect(row).toHaveCount(0);
    await list("page=999&q=%2C%29%28%25"); // odd page and odd characters never break the page
    await expect(page.getByRole("heading", { name: "Enquiries" })).toBeVisible();

    // The search form writes the URL.
    await page.goto("/admin/enquiries");
    await page.getByLabel("Search").fill(enquiry.name);
    await page.getByLabel("Status").selectOption("new");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/q=TEST\+Admin|q=TEST%20Admin/);
    await expect(page).toHaveURL(/status=new/);
    await row.first().click();

    // Detail page.
    await expect(page.getByRole("heading", { name: enquiry.ref })).toBeVisible();
    await expect(page.getByText(enquiry.name).first()).toBeVisible();
    await expect(page.getByText("TEST wheat")).toBeVisible();
    await expect(page.getByRole("link", { name: "Call", exact: true })).toHaveAttribute("href", `tel:${enquiry.phone}`);
    await expect(page.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", new RegExp(`^https://wa.me/${enquiry.phone.slice(1)}\\?text=`));
    await expect(page.getByText("No changes yet.")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    // Change status.
    await page.getByLabel("Status", { exact: true }).selectOption("contacted");
    const html = await (await page.request.get(`/admin/enquiries/${enquiry.id}`)).text();
    const actionName = /name="(\$ACTION_ID_[^"]+)"/.exec(html)?.[1];
    await page.getByRole("button", { name: "Save status" }).click();
    await expect(page.locator("main").getByRole("status")).toHaveText("Status saved.");
    const history = page.locator("section[aria-labelledby=history]");
    await expect(history.getByText("Status: New to Contacted")).toBeVisible();
    await expect(history.getByText(`${staff.name} ·`, { exact: false })).toBeVisible();

    // The change was made by this user, not by the secret key.
    const logged = await admin().from("change_log").select("actor_id, after").eq("table_name", "enquiries").eq("row_id", enquiry.id);
    expect(logged.data).toHaveLength(1);
    expect(logged.data![0]!.actor_id).toBe(staff.id);

    // Assign, call-again date, note.
    await page.getByLabel("Assigned to").selectOption(staff.id);
    await page.getByRole("button", { name: "Save assignment" }).click();
    await expect(page.locator("main").getByRole("status")).toHaveText("Assignment saved.");
    await expect(history.getByText(`Assigned to ${staff.name}`)).toBeVisible();
    await page.getByLabel("Call again on").fill("2030-01-15");
    await page.getByRole("button", { name: "Save date" }).click();
    await expect(page.locator("main").getByRole("status")).toHaveText("Call-again date saved.");
    await expect(page.getByText("15 Jan 2030").first()).toBeVisible();
    await page.getByLabel("Add a note").fill("Called, wants rate for 5 quintal.");
    await page.getByRole("button", { name: "Add note" }).click();
    await expect(page.locator("main").getByRole("status")).toHaveText("Note added.");
    await expect(page.getByText("Called, wants rate for 5 quintal.")).toBeVisible();
    await page.getByLabel("Add a note").fill("   "); // spaces only: the server refuses it with a clear text
    await page.getByRole("button", { name: "Add note" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("Write a note");

    // A visitor posting the same form (no sign-in) changes nothing.
    expect(actionName).toBeTruthy();
    const visitor = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { "x-forwarded-for": fakeIp } });
    const res = await visitor.post(`/admin/enquiries/${enquiry.id}`, {
      multipart: { [actionName!]: "", id: enquiry.id, status: "closed" },
      headers: { origin: baseURL! }, // a real browser sends this; without it Next refuses before our code runs
      maxRedirects: 0,
    });
    expect(res.status()).not.toBe(500);
    expect(await res.text()).not.toContain(enquiry.name);
    await visitor.dispose();
    const after = await admin().from("enquiries").select("status").eq("id", enquiry.id).single();
    expect(after.data?.status).toBe("contacted");

    // Phone width: no sideways scroll on the list.
    await page.goto("/admin/enquiries");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);

    // Log out.
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.goto("/admin/enquiries");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("too many sign-in tries are stopped", async ({ page }) => {
    const email = `limit-${tag}@example.com`;
    for (let i = 0; i < 8; i++) {
      await signIn(page, email, `wrong-password-${i}`);
      await expect(page.locator("main").getByRole("alert")).toHaveText(WRONG);
    }
    await signIn(page, email, "wrong-password-9");
    await expect(page.locator("main").getByRole("alert")).toContainText("Too many tries");
  });
});

test("robots.txt keeps admin out of search engines", async ({ request }) => {
  const text = await (await request.get("/robots.txt")).text();
  expect(text).toMatch(/Disallow: \/admin/);
});
