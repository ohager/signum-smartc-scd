import { readFileSync } from "fs";
import { createRequire } from "module";
import { dirname, join } from "path";

/**
 * The Studio's font faces as a stylesheet plus the files it points at.
 *
 * The docs import `fonts.css` and let Vite handle the files. The Studio cannot:
 * Bun's bundler inlines every font a stylesheet references as a data URI, which
 * put all subsets of all weights (1.5 MB) into the Studio's CSS. So the Studio
 * serves the files itself under `/fonts/` — build.ts writes them to dist,
 * serve.ts answers them in development — and index.html links the stylesheet
 * without the bundler seeing it. Both apps read the same list: `fonts.css`.
 */

export const FONT_URL_PREFIX = "/fonts/";

export interface FontFile {
  /** File name under FONT_URL_PREFIX. */
  name: string;
  /** Absolute path in node_modules. */
  path: string;
}

const require = createRequire(import.meta.url);
const fontsCss = new URL("../fonts.css", import.meta.url);

/** `@fontsource/exo-2/400.css` and friends, as fonts.css lists them. */
function fontsourceImports(): string[] {
  return [...readFileSync(fontsCss, "utf8").matchAll(/@import\s+"([^"]+)"/g)].map((m) => m[1]);
}

export function studioFonts(): { css: string; files: FontFile[] } {
  const files = new Map<string, FontFile>();
  const sheets = fontsourceImports().map((spec) => {
    const sheetPath = require.resolve(spec);
    const dir = dirname(sheetPath);
    return readFileSync(sheetPath, "utf8").replace(/src:[^;]+;/g, (src) => {
      // woff2 only: every browser the Studio runs in reads it.
      const woff2 = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(src);
      if (!woff2) throw new Error(`No woff2 source in ${spec}: ${src}`);
      const name = woff2[1];
      files.set(name, { name, path: join(dir, "files", name) });
      return `src: url(${FONT_URL_PREFIX}${name}) format('woff2');`;
    });
  });
  return { css: sheets.join("\n"), files: [...files.values()] };
}
