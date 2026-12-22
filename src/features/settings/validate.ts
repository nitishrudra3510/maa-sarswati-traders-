import { z } from "zod";
import { prettyPhone, tenDigits } from "./contact";

/** Checks one value. Returns the cleaned text, or an error message. */
export function checkSetting(key: string, raw: string): { ok: true; value: string } | { ok: false; error: string } {
  const v = raw.trim().replace(/\s+/g, " ");
  if (v === "") return { ok: true, value: "" };
  if (v.length > 300) return { ok: false, error: "Use at most 300 characters" };
  if (key === "phone") {
    const ten = tenDigits(v);
    return ten ? { ok: true, value: prettyPhone(ten) } : { ok: false, error: "Enter a 10 digit mobile number, like 84341 09055" };
  }
  if (key === "email") return z.email().safeParse(v).success ? { ok: true, value: v } : { ok: false, error: "Enter an email like name@example.com" };
  if (key === "pin") return /^\d{6}$/.test(v) ? { ok: true, value: v } : { ok: false, error: "Enter a 6 digit PIN code" };
  if (key === "gstin") {
    const g = v.toUpperCase();
    return /^[0-9A-Z]{15}$/.test(g) ? { ok: true, value: g } : { ok: false, error: "GSTIN has 15 letters and digits" };
  }
  return { ok: true, value: v };
}

