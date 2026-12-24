import { expect, test } from "@playwright/test";

test.describe("/products/[slug]", () => {
  test("a product page shows names, rate button, breadcrumb and same-division products", async ({ page }) => {
    await page.goto("/products/wheat");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("गेहूं");
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Products", exact: true })).toHaveAttribute("href", "/products");
    const ask = page.getByRole("link", { name: /Ask today’s rate for Wheat/ }).first();
    await expect(ask).toHaveAttribute("href", /wa\.me\/.*text=.*Wheat/);
    const related = page.locator("section[aria-labelledby=related-h] article");
    expect(await related.count()).toBeGreaterThan(0);
    expect(await related.count()).toBeLessThanOrEqual(4);
    await expect(related.filter({ hasText: /^Wheat$/ })).toHaveCount(0);
    await expect(page).toHaveTitle(/Wheat/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Wheat/);
  });

  test("an unknown product shows a friendly page with a link to /products", async ({ page }) => {
    await page.goto("/products/no-such-product");
    await expect(page.getByRole("heading", { name: "We could not find this product" })).toBeVisible();
    await expect(page.getByRole("link", { name: "See all products" })).toHaveAttribute("href", "/products");
  });

  test("a card links to its product page, and the WhatsApp button stays separate", async ({ page }) => {
    await page.goto("/products");
    const card = page.locator("main article").first();
    const slugLink = card.locator('a[href^="/products/"]');
    const href = await slugLink.getAttribute("href");
    await expect(card.locator('a[href*="wa.me"]')).toHaveAttribute("target", "_blank");
    await slugLink.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });
});
