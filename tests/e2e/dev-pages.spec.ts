import { expect, test } from "@playwright/test";

// Playwright runs against a production build, like the live site.
for (const path of ["/dev/components", "/dev/design-a", "/dev/design-b"]) {
  test(`${path} is not reachable on a production build`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(404);
  });
}
