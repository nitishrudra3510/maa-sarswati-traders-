import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "cta" | "outline" | "outline-light" | "white" | "green";

const base =
  "press inline-flex min-h-12 items-center justify-center gap-2 rounded-ctl border-2 px-[22px] py-[10px] text-center font-semibold leading-tight no-underline select-none";

const variants: Record<ButtonVariant, string> = {
  // Navy: the normal main button on light areas.
  primary: "border-navy bg-navy text-white hover:bg-navy-deep hover:border-navy-deep",
  // Gold: only the single most important action in an area.
  cta: "border-gold bg-gold text-ink hover:bg-wheat hover:border-wheat",
  outline: "border-navy bg-transparent text-navy hover:bg-sand",
  "outline-light": "border-white bg-transparent text-white hover:bg-white hover:text-navy",
  white: "border-white bg-white text-ink hover:bg-cream",
  green: "border-green bg-green text-white hover:bg-navy-deep hover:border-navy-deep",
};

const disabledCls =
  "disabled:border-line disabled:bg-line disabled:text-muted aria-disabled:border-line aria-disabled:bg-line aria-disabled:text-muted";

export function buttonClass(variant: ButtonVariant = "primary", className?: string) {
  return cn(base, variants[variant], disabledCls, className);
}

function Spinner() {
  return (
    <svg className="spin size-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  loading?: boolean;
  /** Text shown while loading, for example "Sending". Defaults to the normal label. */
  loadingText?: ReactNode;
};

export function Button({
  variant = "primary",
  loading = false,
  loadingText,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Spinner />}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant };

export function ButtonLink({ variant = "primary", className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, className)} {...rest} />;
}
