// Usage: node scripts/screenshots.mjs <base-url> <path> [name]
// Saves full-page screenshots at 360, 390, 768 and 1440 px into ./screenshots (ignored by git),
// and reports any sideways page scroll.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const [base = "http://localhost:3000", path = "/", name = "page"] = process.argv.slice(2);
mkdirSync("screenshots", { recursive: true });
const browser = await chromium.launch();
let bad = 0;
for (const width of [360, 390, 768, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(base + path, { waitUntil: "networkidle" });
  // scroll through so scroll-reveal sections appear, then back to top
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(2200);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  if (sw > width) bad++;
  console.log(`${width}px: scrollWidth ${sw}${sw > width ? "  SIDEWAYS SCROLL" : ""}`);
  await page.screenshot({ path: `screenshots/${name}-${width}.png`, fullPage: true });
  await page.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
