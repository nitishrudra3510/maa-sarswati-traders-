/**
 * Pure filter rules for /products. No server-only code, so the filter panel can use it too.
 * URL shape: ?q=gehu&division=agri&division=fert&type=Grain&unit=kg&sort=name
 * Repeated keys mean OR inside one group. Different groups are AND. Unknown values are dropped.
 */

export type SortKey = "popular" | "name";

export type ProductFilters = {
  q: string;
  division: string[];
  type: string[];
  unit: string[];
  sort: SortKey;
};

export type Group = "division" | "type" | "unit";
export const GROUPS: readonly Group[] = ["division", "type", "unit"];

/** The smallest row the filter panel needs to count options. */
export type FacetRow = { id: string; division: string; type: string; units: string[] };

export type Option = { value: string; label: string };
export type Universe = Record<Group, Option[]>;

export const EMPTY_FILTERS: ProductFilters = { q: "", division: [], type: [], unit: [], sort: "popular" };

const UNIT_ORDER = ["quintal", "kg", "tonne", "bags", "litre", "pcs"];
const UNIT_NAME: Record<string, string> = { quintal: "Quintal", kg: "Kg", tonne: "Tonne", bags: "Bags", litre: "Litre", pcs: "Pieces" };
export const unitName = (u: string) => UNIT_NAME[u] ?? u;
export const unitOrder = (u: string) => {
  const i = UNIT_ORDER.indexOf(u);
  return i === -1 ? UNIT_ORDER.length : i;
};

/** Plain words only. Characters that mean something in a search filter are dropped. */
export function cleanQuery(raw: string): string {
  return raw
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\p{N}\s/-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

export function searchTokens(q: string): string[] {
  return cleanQuery(q).split(" ").filter(Boolean).slice(0, 5);
}

type Raw = Record<string, string | string[] | undefined>;
const many = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

/** Reads the URL. Anything not in `universe` is ignored, so a bad link never breaks the page. */
export function parseFilters(raw: Raw, universe: Universe): ProductFilters {
  const pick = (group: Group) => {
    const allowed = new Set(universe[group].map((o) => o.value));
    return [...new Set(many(raw[group]))].filter((v) => allowed.has(v));
  };
  const sort = many(raw.sort)[0];
  return {
    q: cleanQuery(many(raw.q)[0] ?? ""),
    division: pick("division"),
    type: pick("type"),
    unit: pick("unit"),
    sort: sort === "name" ? "name" : "popular",
  };
}

export function toQueryString(f: ProductFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  for (const g of GROUPS) for (const v of f[g]) p.append(g, v);
  if (f.sort !== "popular") p.set("sort", f.sort);
  const s = p.toString();
  return s ? `?${s}` : "";
}

export const hrefFor = (f: ProductFilters) => `/products${toQueryString(f)}`;

export function hasActiveFilters(f: ProductFilters) {
  return !!f.q || GROUPS.some((g) => f[g].length > 0);
}

const valuesOf = (row: FacetRow, g: Group): string[] => (g === "unit" ? row.units : [g === "division" ? row.division : row.type]);

/** OR inside a group, AND between groups. `skip` leaves one group out (used for option counts). */
export function matches(row: FacetRow, f: ProductFilters, skip?: Group): boolean {
  return GROUPS.every((g) => g === skip || f[g].length === 0 || valuesOf(row, g).some((v) => f[g].includes(v)));
}

/** How many products each option would show, given the other groups' choices. */
export function countOptions(rows: FacetRow[], f: ProductFilters, g: Group): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    if (!matches(row, f, g)) continue;
    for (const v of valuesOf(row, g)) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return counts;
}
