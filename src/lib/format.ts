const zone = "Asia/Kolkata";

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { timeZone: zone, day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

/** For a plain date such as 2026-12-30 (no time zone shift). */
export function formatDate(day: string) {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
}

/** +919876543210 becomes +91 98765 43210. Anything else is shown as stored. */
export function formatPhone(phone: string) {
  const m = /^\+91(\d{5})(\d{5})$/.exec(phone);
  return m ? `+91 ${m[1]} ${m[2]}` : phone;
}
