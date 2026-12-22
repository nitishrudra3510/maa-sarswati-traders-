import Link from "next/link";
import type { ReactNode } from "react";

export const submitClass = "btn btn-marigold w-full disabled:opacity-70";

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-ctl border border-error bg-error-bg px-4 py-3 font-semibold text-error">
      {children}
    </p>
  );
}

export function FormNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-ctl border border-success bg-success-bg px-4 py-3 font-semibold text-success">
      {children}
    </p>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center font-semibold text-navy underline underline-offset-4">
      {children}
    </Link>
  );
}

/** Hidden from people. Bots fill it, and then nothing is saved. */
export function Honeypot({ value, onChange }: { value?: string; onChange?: (v: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Leave this field empty
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          {...(onChange ? { value: value ?? "", onChange: (ev) => onChange(ev.target.value) } : {})}
        />
      </label>
    </div>
  );
}
