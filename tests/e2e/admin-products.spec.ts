import { randomBytes, randomInt } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Keys may already be in the environment (CI).
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secret = process.env.SUPABASE_SECRET_KEY;

const tag = randomBytes(4).toString("hex");
const fakeIp = `10.${randomInt(1, 255)}.${randomInt(1, 255)}.${randomInt(1, 255)}`;
test.use({ extraHTTPHeaders: { "x-forwarded-for": fakeIp } });

const admin = () => createClient(url!, secret!, { auth: { persistSession: false } });

type TestUser = { id: string; email: string; password: string };

async function makeUser(kind: "staff" | "customer" | "owner"): Promise<TestUser> {
  const db = admin();
  const email = `ms-test-${kind}-${tag}@example.com`;
  const password = randomBytes(12).toString("base64url") + "aA1!";
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error("Could not create the test user");
  const { error: pe } = await db.from("profiles").update({ role: kind, full_name: `TEST ${kind} ${tag}` }).eq("id", data.user.id);
  if (pe) throw new Error("Could not set the test user's role");
  return { id: data.user.id, email, password };
}

async function signIn(page: Page, u: TestUser) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(u.email);
  await page.getByLabel("Password").fill(u.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function asClient(u: TestUser) {
  const c = createClient(url!, publishable!, { auth: { persistSession: false } });
  const { error } = await c.auth.signInWithPassword({ email: u.email, password: u.password });
  expect(error).toBeNull();
  return c;
}

const png = (color: string) => sharp({ create: { width: 900, height: 600, channels: 3, background: color } }).png().toBuffer();

type Photo = { name: string; mimeType: string; buffer: Buffer };
/** Sends one photo and waits until the page has reloaded with `expectedCount` photos in the list. */
async function uploadPhoto(page: Page, file: Photo, alt: string, expectedCount?: number) {
  await page.locator("#photo-file").setInputFiles(file);
  await page.locator("#photo-alt").fill(alt);
  await page.getByRole("button", { name: "Upload photo" }).click();
  // If the server refuses the file, say why (the page shows the storage status code, never keys).
  if (expectedCount !== undefined) {
    const refused = page.locator('[role="alert"]').filter({ hasText: /photo storage refused|Could not save the photo/ });
    const failed = await Promise.race([
      refused.first().waitFor({ timeout: 20_000 }).then(() => true).catch(() => false),
      expect(page.getByLabel(/^Description of photo \d/)).toHaveCount(expectedCount, { timeout: 20_000 }).then(() => false).catch(() => false),
    ]);
    if (failed) throw new Error(`Upload refused: ${(await refused.first().innerText()).replace(/\s+/g, " ")}`);
  }
  if (expectedCount !== undefined) await expect(page.getByLabel(/^Description of photo \d/)).toHaveCount(expectedCount);
}

test.describe.serial("admin products and settings", () => {
  test.skip(!url || !publishable || !secret, "Supabase keys are not set");

  let staff: TestUser, customer: TestUser, owner: TestUser;
  let productId = "";
  let slug = "";
  const name = `Testgrain ${tag}`;
  let timingsBefore: { value: string; is_public: boolean } | null = null;
  const productCountBefore: { n: number } = { n: 0 };

  test.beforeAll(async ({}, testInfo) => {
    // Runs alone (see playwright.config.ts): it changes products and settings that every public page reads.
    test.skip(testInfo.project.name !== "admin-writes", "runs in the admin-writes project only");
    [staff, customer, owner] = await Promise.all([makeUser("staff"), makeUser("customer"), makeUser("owner")]);
    const { count } = await admin().from("products").select("id", { count: "exact", head: true });
    productCountBefore.n = count ?? 0;
    const t = await admin().from("settings").select("value, is_public").eq("key", "timings").single();
    timingsBefore = t.data;
  });

  // Runs even when a test fails. Each step is tried on its own, so one failure never skips the rest.
  test.afterAll(async () => {
    const db = admin();
    const step = async (what: string, run: () => PromiseLike<unknown>) => {
      try {
        await run();
      } catch (err) {
        console.error(`[test cleanup] ${what} failed: ${err instanceof Error ? err.message : "unknown"}`);
      }
    };
    const removeFiles = async () => {
      const { data: files } = await db.storage.from("products").list(productId);
      if (files?.length) await db.storage.from("products").remove(files.map((f) => `${productId}/${f.name}`));
    };
    if (productId) {
      await step("photo files", removeFiles);
      await step("product log", () => db.from("change_log").delete().eq("table_name", "products").eq("row_id", productId));
      await step("product", () => db.from("products").delete().eq("id", productId)); // images go with it (cascade)
      await step("late photo files", removeFiles); // a photo still in flight when the product went away
    }
    if (timingsBefore) {
      await step("timings", () => db.from("settings").update(timingsBefore!).eq("key", "timings"));
      await step("settings log", () => db.from("change_log").delete().eq("table_name", "settings").eq("row_id", "timings").in("actor_id", [owner?.id, staff?.id].filter(Boolean) as string[]));
    }
    for (const u of [staff, customer, owner]) {
      if (!u) continue;
      await step("user log", () => db.from("change_log").delete().eq("table_name", "profiles").eq("row_id", u.id));
      await step("user", () => db.auth.admin.deleteUser(u.id));
    }
  });

  test("a visitor and a customer cannot open product or settings pages, and the database refuses a customer", async ({ page }) => {
    for (const path of ["/admin/products", "/admin/products/new", "/admin/settings"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/login$/);
    }
    const c = await asClient(customer);
    const edit = await c.from("products").update({ sort: 999 }).eq("slug", "wheat").select("id");
    expect(edit.data ?? []).toHaveLength(0);
    const add = await c.from("products").insert({ slug: `test-${tag}`, division_id: "agri", name_en: "x", name_hi: "x" });
    expect(add.error).not.toBeNull();
    const set = await c.from("settings").update({ value: "hacked" }).eq("key", "phone").select("key");
    expect(set.data ?? []).toHaveLength(0);
    const file = await c.storage.from("products").upload(`test-${tag}/x.webp`, await sharp({ create: { width: 8, height: 8, channels: 3, background: "#fff" } }).webp().toBuffer(), { contentType: "image/webp" });
    expect(file.error).not.toBeNull();
    const { data } = await admin().from("settings").select("value").eq("key", "phone").single();
    expect(data?.value).not.toBe("hacked");
  });

  test("staff add a product: the web address is made from the English name and never changes", async ({ page }) => {
    await signIn(page, staff);
    await page.getByRole("link", { name: "Products", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Products", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Settings" })).toHaveCount(0); // staff do not see the settings link
    await page.getByRole("link", { name: "Add a product" }).click();

    // The list page stays mounted but hidden: look only inside the product form.
    const form = page.locator("#product-form:visible");
    // Zod errors show next to the fields.
    await form.getByRole("button", { name: "Add product" }).click();
    await expect(page.getByText("Enter the Hindi name")).toBeVisible();
    await expect(page.locator("#f-division_id-error")).toHaveText(/Choose a division/);

    await form.getByLabel("Hindi name").fill("टेस्ट अनाज");
    await form.getByLabel("English name").fill(name);
    await form.getByLabel("Division").selectOption("agri");
    await form.getByLabel("Type").fill("Grain");
    await form.getByLabel("Summary").fill("A test product.");
    await form.getByRole("button", { name: "Add a row" }).click();
    await form.getByLabel("Label 1").fill("Pack size");
    await form.getByLabel("Value 1").fill("50 kg");
    await form.getByLabel("Units").fill("kg, quintal");
    await form.getByLabel("Order", { exact: true }).fill("500");
    await form.getByRole("button", { name: "Add product" }).click();
    await expect(page).toHaveURL(/\/admin\/products\/[0-9a-f-]{36}\?saved=1/);
    productId = page.url().match(/products\/([0-9a-f-]{36})/)![1]!;
    slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const row = await admin().from("products").select("slug, units, specs, is_visible").eq("id", productId).single();
    expect(row.data?.slug).toBe(slug);
    expect(row.data?.units).toEqual(["kg", "quintal"]);
    expect(row.data?.specs).toEqual([{ label: "Pack size", value: "50 kg" }]);

    // Editing the English name keeps the web address.
    await form.getByLabel("English name").fill(`${name} renamed`);
    await form.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();
    const after = await admin().from("products").select("slug, name_en").eq("id", productId).single();
    expect(after.data).toEqual({ slug, name_en: `${name} renamed` });

    // change_log records the signed-in person.
    const log = await admin().from("change_log").select("actor_id").eq("table_name", "products").eq("row_id", productId);
    expect(log.data?.length).toBeGreaterThanOrEqual(2);
    expect(log.data?.every((l) => l.actor_id === staff.id)).toBe(true);
  });

  test("a hidden product disappears from the website straight away, and comes back when shown", async ({ page, request }) => {
    const productPage = async () => (await request.get(`/products/${slug}`)).text();
    await expect.poll(async () => (await productPage()).includes(`${name} renamed`)).toBe(true);
    await expect(async () => {
      expect(await (await request.get(`/products?q=${tag}`)).text()).toContain(`${name} renamed`);
    }).toPass();

    await signIn(page, staff);
    await page.goto(`/admin/products/${productId}`);
    await page.getByLabel("Visible on the website").uncheck();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();
    // The visitor's page now shows the friendly "not found" page, not the product.
    const hiddenHtml = await productPage();
    expect(hiddenHtml).toContain("We could not find this product");
    expect(hiddenHtml).not.toContain(`${name} renamed`);
    expect(await (await request.get(`/products?q=${tag}`)).text()).not.toContain(`${name} renamed`);

    // The admin list still shows it, marked Hidden, and the filter finds it.
    await page.goto(`/admin/products?q=${tag}&shown=hidden`);
    await expect(page.getByRole("link", { name: `Edit ${name} renamed` }).first()).toBeVisible();

    await page.goto(`/admin/products/${productId}`);
    await page.getByLabel("Visible on the website").check();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();
    expect(await productPage()).toContain(`${name} renamed`);
  });

  test("a fake image is refused, and alt text is required", async ({ page }) => {
    await signIn(page, staff);
    await page.goto(`/admin/products/${productId}`);
    const upload = (file: Photo, alt: string, count?: number) => uploadPhoto(page, file, alt, count);

    // Text pretending to be a PNG.
    await upload({ name: "evil.png", mimeType: "image/png", buffer: Buffer.from("<script>alert(1)</script> not a picture at all") }, "Fake photo");
    await expect(page.getByText("not a real JPG, PNG or WebP picture")).toBeVisible();
    await expect(page.getByText("“evil.png”")).toBeVisible(); // the admin sees which file failed
    // A real GIF renamed to .jpg is refused too (not an allowed type).
    const gif = await sharp({ create: { width: 10, height: 10, channels: 3, background: "#f00" } }).gif().toBuffer();
    await upload({ name: "a.jpg", mimeType: "image/jpeg", buffer: gif }, "Gif photo");
    await expect(page.getByText("not a real JPG, PNG or WebP picture")).toBeVisible();
    expect((await admin().from("product_images").select("id").eq("product_id", productId)).data).toHaveLength(0);

    // Alt text is required.
    await page.locator("#photo-file").setInputFiles({ name: "ok.png", mimeType: "image/png", buffer: await png("#2a6") });
    await page.locator("#photo-alt").fill(" ");
    await page.getByRole("button", { name: "Upload photo" }).click();
    await expect(page.getByText("Describe the photo in a few words")).toBeVisible();

  });

  test("real pictures are resized, saved as WebP with a random name, and can be reordered and deleted", async ({ page }) => {
    // Needs the "products" storage bucket and its staff policies (supabase/migrations/20261223000000_product_photos_bucket.sql).
    const bucket = await admin().storage.getBucket("products");
    test.skip(!!bucket.error, 'The "products" storage bucket does not exist in this Supabase project yet.');
    await signIn(page, staff);
    await page.goto(`/admin/products/${productId}`);
    const upload = (file: Photo, alt: string, count?: number) => uploadPhoto(page, file, alt, count);

    // Real pictures: a wide one is shrunk to 1600 px.
    const big = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: "#c80" } }).jpeg().toBuffer();
    await upload({ name: "big photo.JPG", mimeType: "image/jpeg", buffer: big }, "Wheat in sacks", 1);
    await expect(page.getByText("Photo added.")).toBeVisible();
    await upload({ name: "two.png", mimeType: "image/png", buffer: await png("#06c") }, "Second photo", 2);
    await expect(page.getByText("Photo added.")).toBeVisible();

    const imgs = (await admin().from("product_images").select("*").eq("product_id", productId).order("sort")).data!;
    expect(imgs).toHaveLength(2);
    for (const i of imgs) {
      expect(i.path).toMatch(new RegExp(`^${productId}/[0-9a-f]{32}\\.webp$`));
      expect(i.path).not.toContain("photo");
    }
    expect(imgs.map((i) => i.alt)).toEqual(["Wheat in sacks", "Second photo"]);
    const dl = await admin().storage.from("products").download(imgs[0]!.path);
    const meta = await sharp(Buffer.from(await dl.data!.arrayBuffer())).metadata();
    expect(meta.format).toBe("webp");
    expect(Math.max(meta.width!, meta.height!)).toBe(1600);

    // The public page shows the photo.
    const html = await (await page.request.get(`/products/${slug}`)).text();
    expect(html).toContain("Wheat in sacks");

    // Reorder, then delete.
    await page.getByRole("button", { name: "Move up photo 2" }).click();
    await expect(page.getByText("Order changed.")).toBeVisible();
    const moved = (await admin().from("product_images").select("alt").eq("product_id", productId).order("sort")).data!;
    expect(moved.map((i) => i.alt)).toEqual(["Second photo", "Wheat in sacks"]);
    await page.getByRole("button", { name: "Delete photo 1" }).click();
    await expect(page.getByText("Photo deleted.")).toBeVisible();
    expect((await admin().from("product_images").select("id").eq("product_id", productId)).data).toHaveLength(1);
    const left = await admin().storage.from("products").list(productId);
    expect(left.data).toHaveLength(1);
  });

  test("unsaved changes ask before leaving", async ({ page }) => {
    await signIn(page, staff);
    await page.goto(`/admin/products/${productId}`);
    await page.getByLabel("Summary").fill("Changed but not saved");
    await expect(page.getByText("You have unsaved changes.")).toBeVisible();
    const seen: string[] = [];
    page.on("dialog", async (d) => {
      seen.push(d.message());
      await d.dismiss();
    });
    await page.getByRole("link", { name: "All products" }).click();
    expect(seen[0]).toContain("not saved");
    await expect(page).toHaveURL(new RegExp(`/admin/products/${productId}`));
    page.removeAllListeners("dialog");
    page.on("dialog", (d) => void d.accept());
    await page.getByRole("link", { name: "All products" }).click();
    await expect(page).toHaveURL(/\/admin\/products$/);
  });

  test("staff cannot open or change settings", async ({ page }) => {
    await signIn(page, staff);
    await page.goto("/admin/settings");
    await expect(page).toHaveURL(/\/admin$/);
    const c = await asClient(staff);
    const before = await admin().from("settings").select("value, is_public").eq("key", "timings").single();
    const res = await c.from("settings").update({ value: "staff was here", is_public: true }).eq("key", "timings").select("key");
    expect(res.data ?? []).toHaveLength(0);
    const after = await admin().from("settings").select("value, is_public").eq("key", "timings").single();
    expect(after.data).toEqual(before.data);
  });

  test("the owner edits settings: the website shows a shown value, and never a hidden or empty one", async ({ page, request }) => {
    await signIn(page, owner);
    await page.getByRole("link", { name: "Settings" }).click();
    await expect(page.getByRole("heading", { name: "Company settings" })).toBeVisible();
    // No ai_ rows on the page.
    await expect(page.getByText(/ai_enabled|ai_daily_tokens|ai_per_hour|ai_keep_days/)).toHaveCount(0);

    // A shown value must not be empty.
    await page.getByLabel("Shop timings").fill("");
    await page.getByLabel("Show on website").nth(4).check();
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByText("Enter a value first")).toBeVisible();

    const text = `Mon to Sat, TEST ${tag}`;
    await page.getByLabel("Shop timings").fill(text);
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();
    await expect.poll(async () => (await (await request.get("/products")).text()).includes(text)).toBe(true);

    // Hide it: it disappears at once.
    await page.getByLabel("Show on website").nth(4).uncheck();
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();
    await expect.poll(async () => (await (await request.get("/products")).text()).includes(text)).toBe(false);

    // A bad phone number is refused, and the website phone is unchanged.
    await page.getByLabel("Phone and WhatsApp number").fill("12345");
    await page.getByRole("button", { name: "Save settings" }).click();
    await expect(page.getByText("Enter a 10 digit mobile number")).toBeVisible();
    const phone = await admin().from("settings").select("value").eq("key", "phone").single();
    expect(phone.data?.value).not.toBe("12345");
  });

  test("the 17 products are unchanged and test data is gone", async () => {
    // Runs last: the test product is still there until afterAll, so it is the only extra row.
    const { count } = await admin().from("products").select("id", { count: "exact", head: true });
    expect(count).toBe(productCountBefore.n + 1);
  });
});
