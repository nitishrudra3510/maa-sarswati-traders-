import type { EnquiryStatus } from "@/lib/supabase/database.types";

export const STATUSES: readonly EnquiryStatus[] = ["new", "contacted", "quotation_sent", "converted", "closed"];

export const STATUS_LABEL: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quotation_sent: "Quotation sent",
  converted: "Converted",
  closed: "Closed",
};

export const isStatus = (v: unknown): v is EnquiryStatus => typeof v === "string" && (STATUSES as readonly string[]).includes(v);
