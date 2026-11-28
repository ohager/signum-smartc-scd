import { describe, it, expect } from "bun:test";
import { readdirSync, readFileSync, statSync, existsSync } from "fs";
import path from "path";
import { SIDEBAR_LABELS, TRANSLATED_LOCALES, starlightLocales } from "./locales";

const DOCS = path.resolve(import.meta.dir, "../content/docs");
const I18N = path.resolve(import.meta.dir, "../content/i18n");
const LOCALE_DIRS = TRANSLATED_LOCALES.map((l) => l.dir);

/** English pages, relative to the docs root: everything outside a locale folder. */
function englishPages(dir = DOCS, rel = ""): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    const relName = rel ? `${rel}/${name}` : name;
    if (statSync(full).isDirectory())
      return !rel && LOCALE_DIRS.includes(name) ? [] : englishPages(full, relName);
    return /\.mdx?$/.test(name) ? [relName] : [];
  });
}

const PAGES = englishPages();

function read(file: string): string {
  return readFileSync(file, "utf8");
}

function withoutCode(source: string): string {
  return source.replace(/^```[\s\S]*?^```/gm, "");
}

function codeBlocks(source: string): string[] {
  return [...source.matchAll(/^```[\s\S]*?^```/gm)].map((m) => m[0]);
}

/** github-slugger, as Starlight uses it, including the `-1` suffix for repeats. */
function slugger() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base = text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\s-]/gu, "")
      .replace(/\s/g, "-");
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };
}

/** Heading anchors in page order: an explicit `{#id}`, else the slug of the text. */
function anchors(source: string): string[] {
  const slug = slugger();
  return [...withoutCode(source).matchAll(/^#{2,6}\s+(.+?)\s*$/gm)].map((m) => {
    const explicit = m[1].match(/\{#([\w-]+)\}$/);
    return explicit ? explicit[1] : slug(m[1]);
  });
}

/** Site-internal link targets: Markdown links, `href="/…"` and frontmatter `link: /…`. */
function internalLinks(source: string): string[] {
  const text = withoutCode(source);
  return [
    ...[...text.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]),
    ...[...text.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]),
    ...[...text.matchAll(/^\s*link:\s*(\/\S*)\s*$/gm)].map((m) => m[1]),
  ];
}

function asides(source: string): string[] {
  return [...withoutCode(source).matchAll(/^:::(\w*)/gm)].map((m) => m[1]);
}

function frontmatterKeys(source: string): string[] {
  const fm = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  return [...fm.matchAll(/^(\w+):/gm)].map((m) => m[1]);
}

describe("docs locales", () => {
  it("are the Studio's nine languages", () => {
    const studio = read(path.resolve(import.meta.dir, "../../../studio/src/i18n/locales.ts"));
    const studioIds = [...studio.matchAll(/\{ id: "([^"]+)"/g)].map((m) => m[1]).sort();
    expect(Object.values(starlightLocales()).map((l) => l.lang).sort()).toEqual(studioIds);
  });

  it("label every sidebar group in every language", () => {
    const langs = ["en", ...TRANSLATED_LOCALES.map((l) => l.lang)].sort();
    for (const [key, labels] of Object.entries(SIDEBAR_LABELS))
      expect({ key, langs: Object.keys(labels).sort() }).toEqual({ key, langs });
  });

  it("translate the docs' own UI strings in every language", () => {
    const en = Object.keys(JSON.parse(read(path.join(I18N, "en.json")))).sort();
    for (const { lang } of TRANSLATED_LOCALES) {
      const file = path.join(I18N, `${lang}.json`);
      const keys = existsSync(file) ? Object.keys(JSON.parse(read(file))).sort() : [];
      expect({ lang, keys }).toEqual({ lang, keys: en });
    }
  });
});

describe.each(TRANSLATED_LOCALES.map((l) => [l.dir] as const))("docs in %s", (dir) => {
  const translated = (page: string) => path.join(DOCS, dir, page);

  it("translate every English page, and only those", () => {
    const pages = existsSync(path.join(DOCS, dir)) ? englishPages(path.join(DOCS, dir)) : [];
    expect(pages.sort()).toEqual([...PAGES].sort());
  });

  for (const page of PAGES) {
    describe(page, () => {
      const exists = existsSync(translated(page));
      const en = read(path.join(DOCS, page));
      const tr = exists ? read(translated(page)) : "";

      // MDX reads `{#id}` as an expression; nothing links the landing page's anchors.
      it.if(exists && page.endsWith(".md"))("keeps the English heading anchors, in order", () => {
        expect(anchors(tr)).toEqual(anchors(en));
      });

      it.if(exists)("links within its own language", () => {
        const bad = internalLinks(tr).filter((l) => !l.startsWith(`/${dir}/`));
        expect(bad).toEqual([]);
      });

      it.if(exists)("links the same pages and anchors as English", () => {
        const strip = (l: string) => l.slice(`/${dir}`.length);
        expect(internalLinks(tr).map(strip).sort()).toEqual(internalLinks(en).sort());
      });

      it.if(exists)("keeps code blocks unchanged", () => {
        expect(codeBlocks(tr)).toEqual(codeBlocks(en));
      });

      it.if(exists)("keeps the asides", () => {
        expect(asides(tr)).toEqual(asides(en));
      });

      it.if(exists)("keeps the frontmatter fields", () => {
        expect(frontmatterKeys(tr)).toEqual(frontmatterKeys(en));
      });

      it.if(exists)("has frontmatter Astro can parse", () => {
        // An unquoted `: ` inside a translated description breaks the build.
        const fm = tr.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
        expect(() => Bun.YAML.parse(fm)).not.toThrow();
      });
    });
  }
});
