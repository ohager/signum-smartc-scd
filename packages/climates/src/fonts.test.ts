import { describe, it, expect } from "bun:test";
import { existsSync, readFileSync } from "fs";

const repo = (path: string) => new URL(`../../../${path}`, import.meta.url);
const read = (path: string) => readFileSync(repo(path), "utf8");

/**
 * The privacy policy promises that no third party sees a visit to the Studio
 * or the docs, apart from the host. Fonts are the easy way to break that: one
 * Google Fonts link and every visitor's IP address goes to Google.
 */
describe("fonts", () => {
  it("are bundled with the climates, not fetched from a font CDN", () => {
    const fontsCss = new URL("../fonts.css", import.meta.url);
    expect(existsSync(fontsCss)).toBe(true);
    const css = readFileSync(fontsCss, "utf8");
    // The weights the Studio and the docs use.
    for (const w of [300, 400, 500, 600, 700]) expect(css).toContain(`@fontsource/exo-2/${w}.css`);
    for (const w of [300, 400, 500, 700]) expect(css).toContain(`@fontsource/jetbrains-mono/${w}.css`);
    for (const w of [400, 700, 900]) expect(css).toContain(`@fontsource/orbitron/${w}.css`);
  });

  it("reach the Studio through its own /fonts/ stylesheet", () => {
    // See font-files.ts for why the Studio doesn't import fonts.css.
    expect(read("apps/studio/src/index.html")).toContain("/fonts/fonts.css");
  });

  it("are loaded from nowhere else in either app", () => {
    for (const file of [
      "apps/studio/styles/globals.css",
      "apps/studio/src/index.html",
      "apps/docs/astro.config.mjs",
      "apps/docs/src/styles/climate.css",
    ]) {
      expect(read(file)).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    }
  });
});
