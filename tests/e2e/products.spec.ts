import { expect, test, type Page } from "@playwright/test";

const cards = (page: Page) => page.locator("main article");
const names = async (page: Page) => (await cards(page).locator("p.font-semibold").allTextContents()).map((t) => t.trim());

test.describe("/products", () => {
  test("search finds wheat from gehu and from गेहूं", async ({ page }) => {
    for (const word of ["gehu", "गेहूं"]) {
      await page.goto(`/products?q=${encodeURIComponent(word)}`);
      await expect(cards(page)).toHaveCount(1);
      expect(await names(page)).toEqual(["Wheat"]);
    }
  });

  test("typing in the search box updates the URL", async ({ page }) => {
    await page.goto("/products");
    await page.getByRole("searchbox", { name: "Search products" }).fill("sariya");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/q=sariya/);
    await expect(cards(page)).toHaveCount(1);
    expect(await names(page)).toEqual(["TMT steel"]);
  });

  test("khad finds fertilizers only", async ({ page }) => {
    await page.goto("/products?q=khad");
    const found = await names(page);
    expect(found).toEqual(expect.arrayContaining(["Urea", "DAP"]));
    expect(found).not.toContain("Wheat");
  });

  test("two filters together: OR inside a group, AND between groups", async ({ page }) => {
    // Fertilizers OR Construction, and sold in bags: cement and the bag fertilizers, no steel (tonne, kg, pcs).
    await page.goto("/products?division=fert&division=build&unit=bags");
    const found = await names(page);
    expect(found).toContain("Cement");
    expect(found).toContain("Urea");
    expect(found).not.toContain("TMT steel");
    expect(found).not.toContain("Wheat");
    await expect(page.getByRole("link", { name: "Remove Fertilizers" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Remove Bags" })).toBeVisible();
  });

  test("ticking filters and Clear all", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "phone uses the sheet, tested below");
    await page.goto("/products");
    const total = await cards(page).count();
    await page.getByRole("checkbox", { name: /Fertilizers/ }).check();
    await expect(page).toHaveURL(/division=fert/);
    await page.getByRole("checkbox", { name: /^Bags/ }).check();
    await expect(page).toHaveURL(/unit=bags/);
    expect(await cards(page).count()).toBeLessThan(total);
    await page.getByRole("link", { name: "Clear all" }).first().click();
    await expect(page).toHaveURL(/\/products$/);
    await expect(cards(page)).toHaveCount(total);
    // back goes to the filtered list
    await page.goBack();
    await expect(page).toHaveURL(/unit=bags/);
  });

  test("phone: bottom sheet shows the count and applies", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone only");
    await page.goto("/products");
    await page.getByRole("button", { name: /^Filters/ }).click();
    const sheet = page.getByRole("dialog", { name: "Filters" });
    await expect(sheet).toBeVisible();
    await sheet.getByRole("checkbox", { name: /Construction materials/ }).check();
    const show = sheet.getByRole("button", { name: /^Show \d+ products?$/ });
    await expect(show).toBeVisible();
    const n = Number((await show.textContent())!.match(/\d+/)![0]);
    await show.click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/division=build/);
    await expect(cards(page)).toHaveCount(n);
  });

  test("a shared filtered link opens directly and bad values are ignored", async ({ page }) => {
    await page.goto("/products?type=Grain&sort=name&division=nope&unit=%3Cscript%3E&q=%25%2C%28");
    expect(await names(page)).toEqual(["Rice", "Wheat"]);
    await expect(page.getByLabel("Sort")).toHaveValue("name");
    await expect(page.getByText("No product found")).toBeHidden();
  });

  test("no product found", async ({ page }) => {
    await page.goto("/products?q=zzzxqj");
    await expect(page.getByRole("heading", { name: "No product found" })).toBeVisible();
    await page.getByRole("link", { name: "Clear all" }).last().click();
    await expect(cards(page).first()).toBeVisible();
  });

  test("cards show Hindi name and a WhatsApp rate link, and a link to the product page", async ({ page }) => {
    await page.goto("/products?q=wheat");
    const card = cards(page).first();
    await expect(card.locator("h3")).toHaveText("गेहूं");
    await expect(card.getByRole("link", { name: /Ask today’s rate/ })).toHaveAttribute("href", /text=/);
    await expect(card.locator("a[href='/products/wheat']")).toHaveCount(1);
  });

  test("no sideways scroll", async ({ page }) => {
    await page.goto("/products");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test("front page links to all products", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "See all products" }).click();
  await expect(page).toHaveURL(/\/products$/);
});
