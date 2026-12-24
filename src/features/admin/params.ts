import { isStatus } from "./labels";
import type { EnquiryStatus } from "@/lib/supabase/database.types";

export const PAGE_SIZE = 25;

export type ListParams = { q: string; status: EnquiryStatus | ""; from: string; to: string; page: number };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const day = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : "");

/** Reads the URL. Anything unknown is dropped, so a hand-typed link never breaks the page. */
export function parseListParams(raw: Record<string, string | string[] | undefined>): ListParams {
  const status = first(raw.status);
  const page = Number.parseInt(first(raw.page), 10);
  return {
    q: first(raw.q).trim().slice(0, 80),
    status: isStatus(status) ? status : "",
    from: day(first(raw.from)),
    to: day(first(raw.to)),
    page: Number.isInteger(page) && page >= 1 && page <= 10000 ? page : 1,
  };
}

export function listHref(p: ListParams) {
  const u = new URLSearchParams();
  if (p.q) u.set("q", p.q);
  if (p.status) u.set("status", p.status);
  if (p.from) u.set("from", p.from);
  if (p.to) u.set("to", p.to);
  if (p.page > 1) u.set("page", String(p.page));
  const s = u.toString();
  return s ? `/admin/enquiries?${s}` : "/admin/enquiries";
}
