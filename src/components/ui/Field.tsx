import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const controlClass =
  "mt-1.5 block min-h-12 w-full rounded-ctl border border-field-line bg-card px-3 py-2.5 text-[17px] text-ink placeholder:text-muted " +
  "hover:border-navy disabled:cursor-not-allowed disabled:border-line disabled:bg-cream disabled:text-muted " +
  "aria-invalid:border-2 aria-invalid:border-error";

type Common = {
  label: ReactNode;
  name: string;
  id?: string;
  hint?: ReactNode;
  /** Say how to fix it: "Enter a 10 digit phone number". */
  error?: ReactNode;
  className?: string;
};

export function FieldMessages({ id, hint, error }: { id: string; hint?: ReactNode; error?: ReactNode }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-[15px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex gap-1.5 text-[15px] font-semibold text-error">
          <span aria-hidden="true">!</span>
          <span>{error}</span>
        </p>
      )}
    </>
  );
}

export function describedBy(id: string, hint?: ReactNode, error?: ReactNode) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

type InputProps = Common & Omit<ComponentProps<"input">, "name" | "id"> & { multiline?: false };
type AreaProps = Common & Omit<ComponentProps<"textarea">, "name" | "id"> & { multiline: true };

/** Text input or textarea with label, hint and error text beside it. */
export function Field(props: InputProps | AreaProps) {
  const { label, name, id: idProp, hint, error, className, multiline, ...rest } = props;
  const id = idProp ?? `f-${name}`;
  const aria = {
    id,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy(id, hint, error),
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-base font-semibold">
        {label}
      </label>
      {multiline ? (
        <textarea {...(rest as ComponentProps<"textarea">)} {...aria} className={cn(controlClass, "min-h-28")} />
      ) : (
        <input {...(rest as ComponentProps<"input">)} {...aria} className={controlClass} />
      )}
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
