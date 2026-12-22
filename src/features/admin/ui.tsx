import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { EnquiryStatus } from "@/lib/supabase/database.types";
import { STATUS_LABEL } from "./labels";

/** Plain buttons for admin: no motion. At least 44px high. */
const btnBase = "inline-flex min-h-12 items-center justify-center gap-2 rounded-ctl border-2 px-5 py-2 text-center font-semibold leading-tight no-underline";
export const btn = {
  main: cn(btnBase, "border-forest bg-forest text-white hover:bg-forest-2"),
  light: cn(btnBase, "border-forest bg-card text-forest hover:bg-pale-green"),
  gold: cn(btnBase, "border-marigold bg-marigold text-dark hover:bg-gold"),
};

const badgeTone: Record<EnquiryStatus, string> = {
  new: "bg-marigold text-dark border-marigold",
  contacted: "bg-pale-green text-forest border-pale-green",
  quotation_sent: "bg-sand-soft text-dark border-line",
  converted: "bg-forest text-white border-forest",
  closed: "bg-card text-muted border-line",
};

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <span className={cn("inline-block rounded-full border px-3 py-0.5 text-[15px] font-semibold whitespace-nowrap", badgeTone[status])}>{STATUS_LABEL[status]}</span>;
}

export function Notice({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={cn("mb-4 rounded-ctl border px-4 py-3 font-semibold", tone === "ok" ? "border-success bg-success-bg text-success" : "border-error bg-error-bg text-error")}>
      {children}
    </p>
  );
}

export const cardClass = "rounded-card border border-line bg-card p-4 md:p-5";

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-2xl font-bold text-forest md:text-3xl">{title}</h1>
      {children}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="mb-3 inline-flex min-h-11 items-center font-semibold text-forest underline underline-offset-4">
      {children}
    </Link>
  );
}
