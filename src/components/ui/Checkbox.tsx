import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { describedBy, FieldMessages } from "./Field";

type CheckboxProps = Omit<ComponentProps<"input">, "type" | "name" | "id"> & {
  label: ReactNode;
  name: string;
  id?: string;
  hint?: ReactNode;
  error?: ReactNode;
};

export function Checkbox({ label, name, id: idProp, hint, error, className, disabled, ...rest }: CheckboxProps) {
  const id = idProp ?? `f-${name}`;
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cn("flex min-h-11 items-start gap-3 py-2.5", disabled ? "cursor-not-allowed text-muted" : "cursor-pointer")}
      >
        <input
          {...rest}
          type="checkbox"
          id={id}
          name={name}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className="mt-0.5 size-[22px] shrink-0 cursor-[inherit] accent-navy aria-invalid:outline-2 aria-invalid:outline-error"
        />
        <span>{label}</span>
      </label>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
