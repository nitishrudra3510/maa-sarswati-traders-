import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { controlClass, describedBy, FieldMessages } from "./Field";

type SelectProps = Omit<ComponentProps<"select">, "name" | "id"> & {
  label: ReactNode;
  name: string;
  id?: string;
  hint?: ReactNode;
  error?: ReactNode;
  options: Array<{ value: string; label: string }>;
  /** Shown first with an empty value, for example "Choose a unit". */
  placeholder?: string;
};

export function Select({ label, name, id: idProp, hint, error, options, placeholder, className, ...rest }: SelectProps) {
  const id = idProp ?? `f-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-base font-semibold">
        {label}
      </label>
      <div className="relative">
        <select
          {...rest}
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(controlClass, "appearance-none pr-10")}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 mt-0.5 -translate-y-1/2 text-navy">
          ▾
        </span>
      </div>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
