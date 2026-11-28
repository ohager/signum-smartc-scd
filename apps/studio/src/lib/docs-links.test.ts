import { describe, it, expect } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "fs";
import path from "path";
import {
  DOCS_ANCHORS,
  DOCS_BASE_URL,
  DOCS_PAGES,
  docsLocalePrefix,
  docsUrl,
  type DocsPage,
} from "./docs-links";
import { LOCALES } from "@/i18n/locales";

const DOCS_CONTENT = path.resolve(
  import.meta.dir,
  "../../../docs/src/content/docs",
);

/** A page's source file; translations live under the locale's URL segment. */
function pageFile(page: DocsPage, prefix = ""): string | undefined {
  const base = path.join(DOCS_CONTENT, prefix, page === "" ? "index" : page);
  return [".md", ".mdx"]
    .map((ext) => base + ext)
    .find((file) => existsSync(file));
}

/** Starlight's heading ids: an explicit `{#id}`, else github-slugger on the heading text. */
function headingId(heading: string): string {
  const explicit = heading.match(/\{#([\w-]+)\}\s*$/);
  if (explicit) return explicit[1];
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

describe("docsUrl", () => {
  it("points at the published docs", () => {
    expect(DOCS_BASE_URL).toBe("https://docs.smartc-studio.signum-network.dev");
  });

  it("builds a page URL with Starlight's trailing slash", () => {
    expect(docsUrl("guides/testing")).toBe(
      "https://docs.smartc-studio.signum-network.dev/guides/testing/",
    );
  });

  it("links the landing page and carries the climate", () => {
    expect(docsUrl("", { climate: "dawn" })).toBe(
      "https://docs.smartc-studio.signum-network.dev/?climate=dawn",
    );
  });

  it("puts the climate before the anchor", () => {
    expect(
      docsUrl("quick-start", { anchor: "deploy", climate: "solaris" }),
    ).toBe(
      "https://docs.smartc-studio.signum-network.dev/quick-start/?climate=solaris#deploy",
    );
  });

  it("keeps English at the root", () => {
    expect(docsUrl("guides/testing", { locale: "en" })).toBe(
      "https://docs.smartc-studio.signum-network.dev/guides/testing/",
    );
  });

  it("links the docs in the Studio's language, lower-cased as Starlight serves it", () => {
    expect(docsUrl("", { locale: "de" })).toBe(
      "https://docs.smartc-studio.signum-network.dev/de/",
    );
    expect(
      docsUrl("quick-start", { anchor: "deploy", climate: "dawn", locale: "pt-BR" }),
    ).toBe(
      "https://docs.smartc-studio.signum-network.dev/pt-br/quick-start/?climate=dawn#deploy",
    );
    expect(docsUrl("privacy", { locale: "zh-CN" })).toBe(
      "https://docs.smartc-studio.signum-network.dev/zh-cn/privacy/",
    );
  });
});

describe.each(LOCALES.map((l) => [l.id] as const))("links into apps/docs (%s)", (locale) => {
  const prefix = docsLocalePrefix(locale);

  it("links only pages that exist", () => {
    for (const page of DOCS_PAGES) {
      expect({ page, exists: !!pageFile(page, prefix) }).toEqual({
        page,
        exists: true,
      });
    }
  });

  it("links only anchors that exist as headings", () => {
    for (const [page, anchors] of Object.entries(DOCS_ANCHORS) as [
      DocsPage,
      readonly string[],
    ][]) {
      const file = pageFile(page, prefix);
      const source = file ? readFileSync(file, "utf8") : "";
      const ids = [...source.matchAll(/^#{2,6}\s+(.+)$/gm)].map((m) =>
        headingId(m[1]),
      );
      for (const anchor of anchors)
        expect({ page, anchor, found: ids.includes(anchor) }).toEqual({
          page,
          anchor,
          found: true,
        });
    }
  });
});

describe("links from the Studio", () => {
  /** Every Studio source file except tests and this module itself. */
  function sources(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) return sources(full);
      return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) && !full.endsWith("docs-links.ts")
        ? [full]
        : [];
    });
  }
  const studio = sources(path.resolve(import.meta.dir, "..")).map((f) => readFileSync(f, "utf8")).join("\n");

  it("uses every page it lists, so the list is the Studio's real entry points", () => {
    for (const page of DOCS_PAGES) {
      expect({ page, linked: studio.includes(`"${page}"`) }).toEqual({ page, linked: true });
    }
  });
});
