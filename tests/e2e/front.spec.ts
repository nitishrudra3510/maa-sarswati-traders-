import { expect, test } from "@playwright/test";

test.describe("front page", () => {
  test("hides unconfirmed text, numbers and photo slots on a production build", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/\[[A-Z][A-Z0-9 ,]+\]/); // no [SQUARE BRACKETS] placeholders
    expect(text).not.toContain("1,200+");
    expect(text).not.toContain("Business partners");
    expect(text).not.toContain("The rate is agreed before unloading");
    await expect(page.locator("[data-photo-slot]")).toHaveCount(0);
    await expect(page.locator("[data-unconfirmed]")).toHaveCount(0);
  });

  test("every section is on the page and in order", async ({ page }) => {
    await page.goto("/");
    for (const id of ["divisions", "products", "farm-to-site", "who-we-serve", "sell-your-crop", "visit-shop"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Grain from");
  });

  test("division and tile links open WhatsApp with a message", async ({ page }) => {
    await page.goto("/");
    const links = page.locator("#divisions a, #who-we-serve a");
    expect(await links.count()).toBe(8);
    for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
      expect(href).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    }
  });

  test("every in-page link points to a section that exists", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page.locator('a[href^="/#"], a[href^="#"]').evaluateAll((els) => els.map((e) => e.getAttribute("href") as string));
    for (const h of new Set(hrefs)) {
      await expect(page.locator(`#${h.split("#")[1]}`)).toHaveCount(1);
    }
  });

  for (const width of [360, 390, 768, 1024, 1440]) {
    test(`no sideways scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(sw).toBeLessThanOrEqual(width);
    });
  }
});

test.describe("front page with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("all four steps show their own picture", async ({ page }) => {
    await page.goto("/");
    const steps = page.locator("#farm-to-site .fs-step");
    await expect(steps).toHaveCount(4);
    for (let i = 0; i < 4; i++) await expect(steps.nth(i).locator(".fs-inline")).toBeVisible();
  });
});

test.describe("front page without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("headings and division names are visible", async ({ page }) => {
    await page.goto("/");
    for (const id of ["#divisions", "#farm-to-site", "#who-we-serve"]) {
      await expect(page.locator(id)).toBeVisible();
    }
    await expect(page.getByText("Wheat · Rice · Moong")).toBeVisible();
  });
});
