import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

try {
  process.loadEnvFile(".env.local");
} catch {
  // Keys may already be in the environment (CI).
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

test.describe("a visitor with only the publishable key", () => {
  test.skip(!url || !key, "Supabase keys are not set");
  const visitor = () => createClient(url!, key!, { auth: { persistSession: false } });

  test("can read visible products", async () => {
    const { data, error } = await visitor().from("products").select("slug, is_visible");
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    expect(data!.every((p) => p.is_visible)).toBe(true);
  });

  for (const table of ["enquiries", "profiles", "change_log"] as const) {
    test(`cannot read ${table}`, async () => {
      const { data, error } = await visitor().from(table).select("*");
      // Either the table is blocked with an error, or no row comes back. Never any data.
      expect(error !== null || data!.length === 0).toBe(true);
      expect(data ?? []).toHaveLength(0);
    });
  }

  test("cannot change a product", async () => {
    const { data } = await visitor().from("products").update({ name_en: "Hacked" }).eq("slug", "wheat").select();
    expect(data ?? []).toHaveLength(0);
  });
});

test("health route answers only ok or not ok", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(["ok", "not ok"]).toContain(await res.text());
});
