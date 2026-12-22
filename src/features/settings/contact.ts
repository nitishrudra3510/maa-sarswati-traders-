import { company } from "@/config/company";

/**
 * What the website may show about the company. Every contact field is either a real, shown value
 * or null. A null field is never drawn: no empty label, no dead link.
 */
export type Contact = {
  name: string;
  since: number;
  place: string | null;
  pin: string | null;
  phoneDisplay: string | null;
  phoneHref: string | null;
  whatsappHref: string | null;
  email: string | null;
  timings: string | null;
  gstin: string | null;
  fssai: string | null;
};

export type SettingLine = { key: string; value: string; is_public: boolean };

/** Keys the owner edits on /admin/settings. The ai_ rows are never listed there. */
export const SETTING_FIELDS: Array<{ key: string; label: string; hint?: string; multiline?: boolean }> = [
  { key: "phone", label: "Phone and WhatsApp number", hint: "10 digit mobile number. Used for Call and WhatsApp buttons." },
  { key: "email", label: "Email" },
  { key: "address", label: "Address" },
  { key: "pin", label: "PIN code" },
  { key: "timings", label: "Shop timings", hint: "For example: Mon to Sat, 9 am to 7 pm" },
  { key: "gstin", label: "GSTIN" },
  { key: "fssai", label: "FSSAI licence number" },
  { key: "fertilizer_licence", label: "Fertilizer licence number" },
  { key: "iso_certificate", label: "ISO certificate" },
  { key: "farmer_accounts", label: "Number of farmer accounts" },
  { key: "business_partners", label: "Number of business partners" },
];

/** "+91 84341 09055", "08434109055" or "8434109055" -> 10 digits, or null. */
export function tenDigits(raw: string) {
  const d = raw.replace(/\D/g, "");
  const ten = d.length === 12 && d.startsWith("91") ? d.slice(2) : d.length === 11 && d.startsWith("0") ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(ten) ? ten : null;
}

export const prettyPhone = (ten: string) => `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`;

/** Today's config, used only when the database cannot be read, or has no row for a key. */
export const fallbackContact: Contact = {
  name: company.name,
  since: company.since,
  place: company.place,
  pin: null,
  phoneDisplay: company.phoneDisplay,
  phoneHref: company.phoneHref,
  whatsappHref: company.whatsappHref,
  email: company.email,
  timings: null,
  gstin: null,
  fssai: null,
};

/**
 * `rows` null = the database could not be read: use the config. Otherwise the rows decide:
 * a hidden or empty value gives null. Only a key with no row at all falls back to the config.
 */
export function buildContact(rows: SettingLine[] | null): Contact {
  if (!rows) return fallbackContact;
  const by = new Map(rows.map((r) => [r.key, r]));
  const shown = (key: string) => {
    const r = by.get(key);
    if (!r) return undefined;
    const v = r.value.trim();
    return r.is_public && v ? v : null;
  };
  const phone = shown("phone");
  const ten = phone ? tenDigits(phone) : null;
  const phoneRowMissing = phone === undefined;
  const email = shown("email");
  const address = shown("address");
  return {
    name: company.name,
    since: company.since,
    place: address === undefined ? company.place : address,
    pin: shown("pin") ?? null,
    phoneDisplay: phoneRowMissing ? company.phoneDisplay : ten ? prettyPhone(ten) : null,
    phoneHref: phoneRowMissing ? company.phoneHref : ten ? `tel:+91${ten}` : null,
    whatsappHref: phoneRowMissing ? company.whatsappHref : ten ? `https://wa.me/91${ten}` : null,
    email: email === undefined ? company.email : email,
    timings: shown("timings") ?? null,
    gstin: shown("gstin") ?? null,
    fssai: shown("fssai") ?? null,
  };
}

/** A WhatsApp link with a ready message, or null when no number is shown. */
export function waLink(c: Contact, text?: string) {
  if (!c.whatsappHref) return null;
  return text ? `${c.whatsappHref}?text=${encodeURIComponent(text)}` : c.whatsappHref;
}
