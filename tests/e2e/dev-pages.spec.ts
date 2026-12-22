import { expect, test } from "@playwright/test";

// Playwright runs against a production build, like the live site.
test("/dev/components is not reachable on a production build", async ({ request }) => {
  const res = await request.get("/dev/components");
  expect(res.status()).toBe(404);
});
