"use client";

import { useSyncExternalStore } from "react";

/** The quote form as typed so far. Kept in the browser, so a refresh loses nothing. */
export type Draft = {
  requestId: string;
  step: number;
  buyer: "" | "business" | "home";
  fullName: string;
  phone: string;
  email: string;
  businessName: string;
  city: string;
  state: string;
  neededBy: string;
  note: string;
};

export const EMPTY_DRAFT: Draft = { requestId: "", step: 0, buyer: "", fullName: "", phone: "", email: "", businessName: "", city: "", state: "", neededBy: "", note: "" };

const KEY = "ms-quote-draft-v1";
let raw: string | null = null;
let cache: Draft = EMPTY_DRAFT;
const listeners = new Set<() => void>();

function read(): Draft {
  let s: string | null = null;
  try {
    s = localStorage.getItem(KEY);
  } catch {
    // Storage blocked: the form works for this visit only.
  }
  if (s === raw) return cache;
  raw = s;
  try {
    const v = s ? (JSON.parse(s) as Partial<Draft>) : {};
    const step = typeof v.step === "number" && v.step >= 0 && v.step <= 3 ? v.step : 0;
    cache = { ...EMPTY_DRAFT, ...Object.fromEntries(Object.entries(v).filter(([k, x]) => k in EMPTY_DRAFT && typeof x === typeof EMPTY_DRAFT[k as keyof Draft])), step };
  } catch {
    cache = EMPTY_DRAFT;
  }
  return cache;
}

function write(next: Draft) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  raw = null;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export const useDraft = () => useSyncExternalStore(subscribe, read, () => EMPTY_DRAFT);
export const draftActions = {
  set: (patch: Partial<Draft>) => write({ ...read(), ...patch }),
  /** The request id is made once and then kept, so a second send is the same enquiry. */
  requestId(): string {
    const d = read();
    if (d.requestId) return d.requestId;
    const id = crypto.randomUUID();
    write({ ...d, requestId: id });
    return id;
  },
  clear: () => write(EMPTY_DRAFT),
};

const noop = () => () => {};
/** False while the page is being hydrated, so saved data does not flash as "empty". */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
