import type { MapEntry } from "../engine/engine.types";

export interface MapGroup {
  k1: string;
  entries: MapEntry[];
}

const byNumber = (a: string, b: string) => {
  const x = BigInt(a);
  const y = BigInt(b);
  return x < y ? -1 : x > y ? 1 : 0;
};

/** The map as the Maps tab shows it: one group per key1, both keys in numeric order. */
export function groupMaps(entries: readonly MapEntry[]): MapGroup[] {
  const groups = new Map<string, MapEntry[]>();
  for (const e of entries) groups.set(e.k1, [...(groups.get(e.k1) ?? []), e]);
  return [...groups.entries()]
    .sort(([a], [b]) => byNumber(a, b))
    .map(([k1, list]) => ({ k1, entries: [...list].sort((a, b) => byNumber(a.k2, b.k2)) }));
}

/** An entry's identity across steps: both keys. */
export function mapEntryKey(e: MapEntry): string {
  return `${e.k1}:${e.k2}`;
}
