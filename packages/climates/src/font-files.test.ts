import { describe, it, expect } from "bun:test";
import { existsSync } from "fs";
import { FONT_URL_PREFIX, studioFonts } from "./font-files";

describe("studioFonts", () => {
  const { css, files } = studioFonts();

  it("serves every face from the Studio's own /fonts/, as woff2 only", () => {
    const urls = [...css.matchAll(/url\(([^)]*)\)/g)].map((m) => m[1].replace(/["']/g, ""));
    expect(urls.length).toBeGreaterThan(20);
    for (const url of urls) {
      expect(url.startsWith(FONT_URL_PREFIX)).toBe(true);
      expect(url.endsWith(".woff2")).toBe(true);
    }
    expect(css).not.toContain(".woff)");
  });

  it("lists a real file for every url, and nothing else", () => {
    const urls = new Set([...css.matchAll(/url\(([^)]*)\)/g)].map((m) => m[1].replace(/["']/g, "").slice(FONT_URL_PREFIX.length)));
    expect(new Set(files.map((f) => f.name))).toEqual(urls);
    for (const f of files) expect(existsSync(f.path)).toBe(true);
  });

  it("covers the three families in the weights fonts.css names", () => {
    const faces = [...css.matchAll(/font-family:\s*'([^']+)';[\s\S]*?font-weight:\s*(\d+)/g)].map((m) => `${m[1]} ${m[2]}`);
    for (const w of [300, 400, 500, 600, 700]) expect(faces).toContain(`Exo 2 ${w}`);
    for (const w of [300, 400, 500, 700]) expect(faces).toContain(`JetBrains Mono ${w}`);
    for (const w of [400, 700, 900]) expect(faces).toContain(`Orbitron ${w}`);
  });
});
