"use client";

import { useSyncExternalStore } from "react";

/** One product in the visitor's list. `units` come from the database when the product is added. */
export type ListItem = { slug: string; name: string; nameHi: string; units: string[]; quantity: number; unit: string };

const KEY = "ms-list-v1";
const EMPTY: ListItem[] = [];
let raw: string | null = null;
let cache: ListItem[] = EMPTY;
const listeners = new Set<() => void>();

const isItem = (x: unknown): x is ListItem => {
  const i = x as ListItem;
  return !!i && typeof i.slug === "string" && typeof i.name === "string" && typeof i.unit === "string" && typeof i.quantity === "number" && Array.isArray(i.units);
};

function read(): ListItem[] {
  let s: string | null = null;
  try {
    s = localStorage.getItem(KEY);
  } catch {
    // Storage blocked: the list works for this visit only.
  }
  if (s === raw) return cache;
  raw = s;
  try {
    const v: unknown = s ? JSON.parse(s) : [];
    cache = Array.isArray(v) && v.length ? v.filter(isItem).slice(0, 30) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(items: ListItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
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

export const useList = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const listActions = {
  add(p: { slug: string; name: string; nameHi: string; units: string[] }) {
    const items = read();
    if (items.some((i) => i.slug === p.slug) || items.length >= 30) return;
    write([...items, { ...p, quantity: 1, unit: p.units[0] ?? "kg" }]);
  },
  remove: (slug: string) => write(read().filter((i) => i.slug !== slug)),
  update: (slug: string, patch: Partial<Pick<ListItem, "quantity" | "unit">>) => write(read().map((i) => (i.slug === slug ? { ...i, ...patch } : i))),
  clear: () => write(EMPTY),
};
