import { CLIMATE_IDS, DEFAULT_CLIMATE, climateById, type ClimateId } from "@smartc-studio/climates";

/**
 * Which climate the docs wear.
 *
 * The Studio and the docs live on different hosts, so they cannot share
 * `localStorage`. Links from the Studio carry `?climate=<id>`; the docs apply
 * it and remember it under their own key.
 *
 * `ClimateProvider.astro` inlines a copy of this logic (it must run before
 * first paint, before any module loads); `climate.test.ts` keeps the two in step.
 */

export const STORAGE_KEY = "smartc-docs-climate";

const isClimate = (value: string | null | undefined): value is ClimateId =>
  !!value && (CLIMATE_IDS as readonly string[]).includes(value);

/** The query's climate if known, else the stored one if known, else the default. */
export function resolveClimate(search: string, stored: string | null): ClimateId {
  const fromQuery = new URLSearchParams(search).get("climate");
  if (isClimate(fromQuery)) return fromQuery;
  if (isClimate(stored)) return stored;
  return DEFAULT_CLIMATE;
}

/** Starlight's own light/dark mode for a climate: only Dawn is light. */
export function climateBase(id: ClimateId): "light" | "dark" {
  return climateById(id)?.base === "vs" ? "light" : "dark";
}
