import { isDev } from "@/lib/env";
import { cn } from "@/lib/cn";

type PhotoSlotProps = {
  /** What photo goes here, for example "The owner and team at the store". */
  label: string;
  aspect?: string;
  className?: string;
};

/**
 * Placeholder for a real photo that has not arrived yet.
 * Shown only in development. On a deployed build it renders nothing, so no empty box takes space.
 * Callers should also drop any wrapper that would leave a gap: use `showPhotoSlots`.
 */
export function PhotoSlot({ label, aspect = "16 / 10", className }: PhotoSlotProps) {
  if (!isDev) return null;
  return (
    <div
      data-photo-slot
      className={cn(
        "flex w-full items-center justify-center rounded-ctl border-2 border-dashed border-field-line bg-sand p-3.5 text-center text-base text-muted",
        className,
      )}
      style={{ aspectRatio: aspect }}
    >
      Photo needed: {label}
    </div>
  );
}

export const showPhotoSlots = isDev;
