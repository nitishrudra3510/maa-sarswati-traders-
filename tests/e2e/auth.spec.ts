import { randomBytes, randomInt } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { safeNext } from "../../src/lib/safe-redirect";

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
// Each test process uses its own IP, so the limits of one run never block another.
const fakeIp = `10.${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}`;
test.use({ extraHTTPHeaders: { "x-forwarded-for": fakeIp } });

const admin = () => createClient(url!, secret!, { auth: { persistSession: false } });
const phoneNo = () => `9${String(randomInt(0, 1_000_000_000)).padStart(9, "0")}`;
const created = new Set<string>(); // emails of every temporary user made here

async function makeUser(kind: "staff" | "customer") {
  const db = admin();
  const email = `ms-test-auth-${kind}-${tag}@example.com`;
  const password = randomBytes(12).toString("base64url") + "aA1!";
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error("Could not create the test user");
  created.add(email);
  const { error: pe } = await db.from("profiles").update({ role: kind, full_name: `TEST ${kind} ${tag}` }).eq("id", data.user.id);
  if (pe) throw new Error("Could not set the test user's role");
  return { id: data.user.id, email, password };
}

async function removeTestUsers() {
  const db = admin();
  for (const email of created) {
    const { data } = await db.from("profiles").select("id").eq("email", email).maybeSingle();
    if (data) await db.auth.admin.deleteUser(data.id);
  }
}

async function logIn(page: Page, email: string, password: string, next?: string) {
  await page.goto(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  // the form works once React has taken over the page
  await page.waitForFunction(() => {
    const form = document.querySelector("main form");
    return !!form && Object.keys(form).some((k) => k.startsWith("__reactFiber"));
  });
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test.describe("safe redirect paths", () => {
  test("only paths inside the site are allowed", () => {
    expect(safeNext("/products?x=1", "/account")).toBe("/products?x=1");
    for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)", "evil.com", "/\n/evil.com", "/auth/confirm?next=/", "", undefined, 5]) {
      expect(safeNext(bad, "/account"), String(bad)).toBe("/account");
    }
  });
});

test.describe.serial("customer sign up and log in", () => {
  test.skip(!url || !publishable || !secret, "Supabase keys are not set");
  test.afterAll(removeTestUsers);

  const email = `ms-test-auth-signup-${tag}@example.com`;
  const password = `Pass-${randomBytes(6).toString("hex")}`;
  const phone = phoneNo();
  const name = `TEST Signup ${tag}`;

  test("sign up in 3 steps, save the profile from the server, then log out", async ({ page }) => {
    created.add(email);
    await page.goto("/signup");
    await expect(page.getByRole("heading", { name: "Step 1 of 3: Account type" })).toBeVisible();

    // step 1 cannot be skipped
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByText("Choose the account type")).toBeVisible();
    await page.getByRole("radio", { name: /Dealer/ }).check();
    await page.getByRole("button", { name: "Next" }).click();

    // step 2: short password is refused beside the field; Dealer needs a business name
    await expect(page.getByRole("heading", { name: "Step 2 of 3: Your details" })).toBeVisible();
    await page.getByLabel("Your name").fill(name);
    await page.getByLabel("Mobile number").fill(`+91 ${phone.slice(0, 5)} ${phone.slice(5)}`);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("short1234");
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByText("Enter your business name")).toBeVisible();
    await expect(page.getByText("Use at least 10 characters")).toBeVisible();
    await page.getByLabel("Business name").fill(`TEST Traders ${tag}`);
    await page.getByLabel("Password", { exact: true }).fill(password);

    // show and hide
    const pw = page.getByLabel("Password", { exact: true });
    await expect(pw).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(pw).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Hide password" }).click();
    await expect(pw).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Next" }).click();

    // step 3
    await expect(page.getByRole("heading", { name: "Step 3 of 3: Your place" })).toBeVisible();
    const whatsapp = page.getByLabel("Send me updates on WhatsApp");
    await expect(whatsapp).not.toBeChecked();
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByText("Enter your village or city")).toBeVisible();
    await expect(page.getByText("Enter a 6 digit PIN code")).toBeVisible();
    await page.getByLabel("Village or city").fill("Nawada");
    await page.getByLabel("District").fill("Nawada");
    await page.getByLabel("State").selectOption("Bihar");
    await page.getByLabel("PIN code").fill("805110");
    await page.getByLabel("Language").selectOption("hi");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("heading", { name: `Welcome, ${name}` })).toBeVisible();

    // saved from the server, with the role left as customer and the box left unticked
    const { data: p } = await admin().from("profiles").select("*").eq("email", email).single();
    expect(p).toMatchObject({
      role: "customer",
      approval: "approved",
      account_type: "partner",
      full_name: name,
      phone: `+91${phone}`,
      business_name: `TEST Traders ${tag}`,
      village: "Nawada",
      district: "Nawada",
      state: "Bihar",
      pin: "805110",
      language: "hi",
      whatsapp_ok: false,
    });

    // log out
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login\?next=(%2F|\/)account$/);
  });

  test("an email that already exists gets the same 'check your email' screen and nothing changes", async ({ page }) => {
    const before = await admin().from("profiles").select("full_name, account_type, phone").eq("email", email).single();
    await page.goto("/signup");
    await page.getByRole("radio", { name: /Home/ }).check();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Your name").fill("TEST Intruder");
    await page.getByLabel("Mobile number").fill(phoneNo());
    await page.getByLabel("Email").fill(email.toUpperCase());
    await page.getByLabel("Password", { exact: true }).fill("Another-pass-123");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Village or city").fill("Patna");
    await page.getByLabel("District").fill("Patna");
    await page.getByLabel("State").selectOption("Bihar");
    await page.getByLabel("PIN code").fill("800001");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
    await expect(page.getByText(/already registered|already exists/i)).toHaveCount(0);
    const after = await admin().from("profiles").select("full_name, account_type, phone").eq("email", email).single();
    expect(after.data).toEqual(before.data);
  });

  test("log in, wrong password, unknown email and the redirect rules", async ({ page }) => {
    // wrong password and unknown email give the same text
    await logIn(page, email, "not-the-password-1");
    await expect(page.locator("main p[role=alert]")).toHaveText(WRONG);
    await expect(page).toHaveURL(/\/login/);
    await logIn(page, `nobody-${tag}@example.com`, "not-the-password-1");
    await expect(page.locator("main p[role=alert]")).toHaveText(WRONG);

    // right password; a link to another site is ignored
    await logIn(page, email, password, "https://evil.example/steal");
    await expect(page).toHaveURL(/\/account$/);
    await page.getByRole("button", { name: "Log out" }).click();
    await logIn(page, email, password, "//evil.example");
    await expect(page).toHaveURL(/\/account$/);
    await page.getByRole("button", { name: "Log out" }).click();

    // an inside path is kept
    await logIn(page, email, password, "/products");
    await expect(page).toHaveURL(/\/products$/);
  });

  test("a customer is blocked from /admin, also when sent there by the login page", async ({ page }) => {
    const customer = await makeUser("customer");
    await logIn(page, customer.email, customer.password, "/admin");
    await expect(page).toHaveURL(/\/account$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.goto("/admin/enquiries");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("staff who use /login go to /admin", async ({ page }) => {
    const staff = await makeUser("staff");
    await logIn(page, staff.email, staff.password);
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("forgot and reset password", async ({ page }) => {
    await page.goto("/forgot-password");
    await page.getByLabel("Email").fill(`nobody-${tag}@example.com`);
    await page.getByRole("button", { name: "Send the link" }).click();
    await expect(page.getByText(/Check your email\. If we can use that address/)).toBeVisible();

    await page.goto("/reset-password");
    await expect(page.getByRole("heading", { name: "This link has expired" })).toBeVisible();
    await page.goto("/auth/confirm?code=bad&next=https://evil.example");
    await expect(page).toHaveURL(/\/login\?link=bad$/);
    await expect(page.getByText(/That link did not work/)).toBeVisible();
  });

  test("a bot that fills the hidden field gets the normal screen and nothing is created", async ({ page }) => {
    const botEmail = `ms-test-auth-bot-${tag}@example.com`;
    created.add(botEmail);
    await page.goto("/signup");
    await page.getByRole("radio", { name: /Home/ }).check();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Your name").fill("TEST Bot");
    await page.getByLabel("Mobile number").fill(phoneNo());
    await page.getByLabel("Email").fill(botEmail);
    await page.getByLabel("Password", { exact: true }).fill("Bot-password-123");
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByLabel("Village or city").fill("Patna");
    await page.getByLabel("District").fill("Patna");
    await page.getByLabel("State").selectOption("Bihar");
    await page.getByLabel("PIN code").fill("800001");
    await page.locator('input[name="website"]').fill("http://spam.example", { force: true });
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
    const { data } = await admin().from("profiles").select("id").eq("email", botEmail);
    expect(data ?? []).toHaveLength(0);
  });

  test("too many wrong passwords are stopped", async ({ page }) => {
    const target = `limit-${tag}@example.com`;
    for (let i = 0; i < 8; i++) await logIn(page, target, "wrong-password-1");
    await logIn(page, target, "wrong-password-1");
    await expect(page.locator("main p[role=alert]")).toContainText("Too many tries");
  });
});

test.describe("header and layout", () => {
  test("Log in and Create account stay on one line from 1024px", async ({ page }) => {
    for (const width of [1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const header = page.locator("header#front-header");
      await expect(header.getByRole("link", { name: "Log in" })).toBeVisible();
      await expect(header.getByRole("link", { name: "Create account" })).toBeVisible();
      const bad = await header.evaluate((h) => {
        const box = h.getBoundingClientRect();
        return [...h.querySelectorAll<HTMLElement>("a, button")]
          .filter((el) => el.offsetParent !== null)
          .map((el) => ({ t: (el.textContent ?? "").trim(), r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.top < box.top || r.bottom > box.bottom || r.right > window.innerWidth || r.height > 60)
          .map(({ t }) => t);
      });
      expect(bad, `wrapped or cut off at ${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `sideways scroll at ${width}px`).toBe(true);
      if (width < 1280) await expect(header.getByRole("button", { name: "Menu" })).toBeVisible();
    }
  });

  test("phone menu has Log in and Create account", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu.getByRole("link", { name: "Log in" })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Create account" })).toBeVisible();
  });

  test("phones see the form only; wide screens also see the green panel", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/login");
    await expect(page.locator("aside")).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("aside")).toBeVisible();
  });

  test("step change motion stops when reduced motion is asked for", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/signup");
    expect(await page.locator(".auth-step").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    expect(await page.locator(".auth-step").first().evaluate((el) => getComputedStyle(el).animationName)).not.toBe("none");
  });
});
