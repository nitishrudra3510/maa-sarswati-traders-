import { expect, test } from "@playwright/test";

// The old site's phone menu never opened. This guards the new one.
test.describe("phone menu", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens, keeps focus inside, locks scroll, and closes", async ({ page }) => {
    await page.goto("/");
    const menuButton = page.getByRole("button", { name: "Menu" });
    await expect(menuButton).toBeVisible();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");

    // open
    await menuButton.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden");

    // focus stays inside while tabbing
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => !!document.activeElement?.closest("dialog"));
      expect(inside, `focus left the menu after ${i + 1} tabs`).toBe(true);
    }

    // Escape closes and returns focus to the Menu button
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(menuButton).toBeFocused();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");

    // the Close button closes it too
    await menuButton.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
    await expect(menuButton).toBeFocused();

    // a link inside closes it
    await menuButton.click();
    await dialog.getByRole("link", { name: "How it works" }).click();
    await expect(dialog).toBeHidden();

    // call and WhatsApp buttons sit at the bottom of the menu
    await menuButton.click();
    await expect(dialog.getByRole("link", { name: /^Call/ })).toHaveAttribute("href", "tel:+918434109055");
    await expect(dialog.getByRole("link", { name: "WhatsApp" })).toBeVisible();
  });

  test("bottom bar shows and does not cover the end of the page", async ({ page }) => {
    await page.goto("/");
    const bar = page.getByRole("navigation", { name: "Quick links" });
    await expect(bar).toBeVisible();
    await expect(bar.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+918434109055");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const barTop = (await bar.boundingBox())!.y;
    const footerBottom = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().bottom);
    expect(footerBottom).toBeLessThanOrEqual(barTop + 1);
  });

  test("no links to pages that are not built", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const h of hrefs) {
      const path = h.split("#")[0] || "/";
      expect(path === "/" || path === "/products" || path === "/quote" || path === "/login" || path === "/signup" || path === "/account" || ["/about", "/contact", "/privacy", "/terms"].includes(path) || /^\/products\/[a-z0-9-]+$/.test(path), `link to ${h}`).toBe(true);
    }
  });
});

test.describe("desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("no phone menu button or bottom bar", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Quick links" })).toBeHidden();
  });
});
