import { describe, it, expect } from "bun:test";
import { readFileSync } from "fs";
import { CLIMATE_IDS } from "./climates";

const css = readFileSync(new URL("../climates.css", import.meta.url), "utf8");

/** The custom properties a climate's rule block declares, sorted. */
function tokensOf(id: string): string[] {
  const block = new RegExp(`\\[data-climate="${id}"\\][^{]*\\{([^}]*)\\}`).exec(css);
  if (!block) return [];
  return [...block[1].matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]).sort();
}

describe("climates.css", () => {
  it("defines every climate for both the Studio and the docs selector", () => {
    for (const id of CLIMATE_IDS) {
      expect(css).toContain(`[data-theme="${id}"]`);
      expect(css).toContain(`[data-climate="${id}"]`);
    }
  });

  it("gives every climate the same token names", () => {
    // Terminal alone adds --font-body: it is the mono climate.
    const reference = tokensOf("nexus");
    expect(reference.length).toBeGreaterThan(10);
    for (const id of CLIMATE_IDS) {
      expect(tokensOf(id).filter((t) => t !== "--font-body")).toEqual(reference);
    }
  });
});
