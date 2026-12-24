"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";

export function LoadingDemo() {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="primary"
      loading={busy}
      loadingText="Sending"
      onClick={() => {
        setBusy(true);
        setTimeout(() => setBusy(false), 2000);
      }}
    >
      Send request (loading)
    </Button>
  );
}

export function ChipDemo() {
  const [chips, setChips] = useState(["Wheat", "Bags", "Fertilizers"]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <Chip key={c} tone="navy" onRemove={() => setChips((x) => x.filter((y) => y !== c))}>
          {c}
        </Chip>
      ))}
      <Chip>Plain</Chip>
      <Chip tone="green">Success</Chip>
      <Chip tone="gold">Highlight</Chip>
      <Chip tone="red">Error</Chip>
      {chips.length < 3 && (
        <Button variant="outline" onClick={() => setChips(["Wheat", "Bags", "Fertilizers"])}>
          Reset chips
        </Button>
      )}
    </div>
  );
}

export function ShutterReplay({ children }: { children: ReactNode }) {
  const [n, setN] = useState(0);
  return (
    <div>
      <div key={n}>{children}</div>
      <Button variant="outline" className="mt-4" onClick={() => setN((x) => x + 1)}>
        Close and open the shutter again
      </Button>
    </div>
  );
}

export function MotionStatus() {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  if (reduced === null) return <p>Motion setting: checking</p>;
  return (
    <p>
      Motion setting: <b>{reduced ? "reduce (all animation off)" : "normal"}</b>. Turn on “Reduce motion” in your
      phone or computer settings to test.
    </p>
  );
}
