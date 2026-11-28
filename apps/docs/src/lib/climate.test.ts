import { describe, it, expect } from "bun:test";
import { readFileSync } from "fs";
import { CLIMATE_IDS } from "@smartc-studio/climates";
import { climateBase, resolveClimate, STORAGE_KEY } from "./climate";

describe("resolveClimate", () => {
  it("takes a known climate from the query, over the stored one", () => {
    expect(resolveClimate("?climate=solaris", "dawn")).toBe("solaris");
  });

  it("ignores an unknown query value and falls back to the stored climate", () => {
    expect(resolveClimate("?climate=aurora", "dawn")).toBe("dawn");
  });

  it("falls back to nexus when the query is empty and nothing is stored", () => {
    expect(resolveClimate("?climate=", null)).toBe("nexus");
  });

  it("uses the stored climate without a query", () => {
    expect(resolveClimate("", "terminal")).toBe("terminal");
  });

  it("falls back to nexus when the stored value is garbage", () => {
    expect(resolveClimate("", "garbage")).toBe("nexus");
  });

  it("reads the climate among other query parameters", () => {
    expect(resolveClimate("?utm=yt&climate=dawn", null)).toBe("dawn");
  });
});

describe("climateBase", () => {
  it("is light only for dawn, so Starlight's own light styles apply there", () => {
    expect(climateBase("dawn")).toBe("light");
    for (const id of ["nexus", "solaris", "terminal"] as const) {
      expect(climateBase(id)).toBe("dark");
    }
  });
});

describe("ClimateProvider", () => {
  const script = readFileSync(new URL("../components/ClimateProvider.astro", import.meta.url), "utf8");

  it("takes the climate list from the package at build time, so it cannot drift", () => {
    expect(CLIMATE_IDS.length).toBe(4);
    expect(script).toMatch(/import \{[^}]*CLIMATE_IDS[^}]*\} from "@smartc-studio\/climates"/);
    expect(script).toMatch(/define:vars=\{\{[^}]*ids: CLIMATE_IDS/);
  });

  it("drops ?climate= from the address once applied, so a reload keeps the reader's own choice", () => {
    expect(script).toContain('searchParams.delete("climate")');
    expect(script).toContain("history.replaceState");
  });

  it("stores under the same key as the picker", () => {
    expect(script).toMatch(/import \{[^}]*STORAGE_KEY[^}]*\} from "\.\.\/lib\/climate"/);
    expect(script).toContain("key: STORAGE_KEY");
  });
});
