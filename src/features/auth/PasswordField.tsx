"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { controlClass, describedBy, FieldMessages } from "@/components/ui/Field";
import { cn } from "@/lib/cn";

type Props = Omit<ComponentProps<"input">, "type" | "name" | "id"> & {
  label: ReactNode;
  name: string;
  hint?: ReactNode;
  error?: ReactNode;
};

/** Password box with a real Show / Hide button (44px high, keyboard friendly). */
export function PasswordField({ label, name, hint, error, className, ...rest }: Props) {
  const [shown, setShown] = useState(false);
  const id = `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-base font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          {...rest}
          id={id}
          name={name}
          type={shown ? "text" : "password"}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(controlClass, "pr-24")}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-pressed={shown}
          aria-controls={id}
          className="absolute top-2 right-2 h-11 min-w-[4.5rem] rounded-ctl px-3 text-[16px] font-semibold text-navy underline underline-offset-4 hover:bg-pale-green"
        >
          {shown ? "Hide" : "Show"}
          <span className="sr-only"> password</span>
        </button>
      </div>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
