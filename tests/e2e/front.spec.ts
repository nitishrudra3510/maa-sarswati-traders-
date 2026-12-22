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

  test("truck story pauses, and choosing a stop pauses it", async ({ page }) => {
    await page.goto("/");
    const story = page.locator("#work");
    const pause = story.getByRole("button", { name: "Pause" });
    await expect(pause).toBeVisible();
    await pause.click();
    await expect(story.getByRole("button", { name: "Play" })).toBeVisible();
    await story.getByRole("button", { name: "Play" }).click();
    await story.getByRole("button", { name: /We store/ }).click();
    await expect(story.getByRole("button", { name: /We store/ })).toHaveAttribute("aria-pressed", "true");
    await expect(story.getByRole("button", { name: "Play" })).toBeVisible();
  });

  test("division panels open on tap", async ({ page }) => {
    await page.goto("/");
    const fert = page.getByRole("button", { name: /Fertilizers/ }).first();
    await fert.click();
    await expect(fert).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("For farmers before each season")).toBeVisible();
    await expect(page.getByText("Bought from farmers and suppliers.")).toBeHidden();
  });

  test("who you are switches the answer", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /I am a farmer/ }).click();
    await expect(page.getByText("Offer your crop with photos")).toBeVisible();
    await expect(page.getByText("Bulk quotations in writing")).toBeHidden();
  });

  test("no sideways scroll at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw).toBeLessThanOrEqual(360);
  });
});

test.describe("front page with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("story does not play by itself and content is visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#work").getByRole("button", { name: "Play" })).toBeVisible();
    const opacity = await page.locator("#who").evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe("1");
  });
});

test.describe("front page without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all sections and panel texts are visible", async ({ page }) => {
    await page.goto("/");
    for (const id of ["#work", "#what", "#who"]) {
      expect(await page.locator(id).evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    }
    await expect(page.getByText("For farmers before each season")).toBeVisible();
    await expect(page.getByText("Offer your crop with photos")).toBeVisible();
  });
});
