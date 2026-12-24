/**
 * Only paths inside this site may be used as a "go here after login" target.
 * Anything else (other sites, //host, \\host, javascript:, control characters) becomes the fallback.
 */
export function safeNext(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 300) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const u = new URL(value, "http://internal.invalid");
    if (u.origin !== "http://internal.invalid") return fallback;
    // never loop back into the auth handlers
    if (u.pathname.startsWith("/auth/")) return fallback;
    return u.pathname + u.search + u.hash;
  } catch {
    return fallback;
  }
}
