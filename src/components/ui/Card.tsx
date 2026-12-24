import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const cardCls = "block rounded-card border border-line bg-card p-5 text-ink";

export function Card({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn(cardCls, className)} {...rest} />;
}

/** A whole card that is one link. Lifts 4px on hover. */
export function CardLink({ className, ...rest }: ComponentProps<typeof Link>) {
  return <Link className={cn(cardCls, "lift no-underline hover:border-navy", className)} {...rest} />;
}
