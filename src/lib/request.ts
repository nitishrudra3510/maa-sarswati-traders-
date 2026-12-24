import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";

/** HMAC of a value, so rate-limit keys never hold a raw email, phone or IP. */
export const hashKey = (value: string) =>
  createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update(value).digest("hex").slice(0, 32);

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
