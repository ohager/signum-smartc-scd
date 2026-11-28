import { describe, it, expect } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "fs";
import path from "path";
import {
  DOCS_ANCHORS,
  DOCS_BASE_URL,
  DOCS_PAGES,
  docsUrl,
  type DocsPage,
} from "./docs-links";

const DOCS_CONTENT = path.resolve(
  import.meta.dir,
  "../../../docs/src/content/docs",
);

function pageFile(page: DocsPage): string | undefined {
  const base = path.join(DOCS_CONTENT, page === "" ? "index" : page);
  return [".md", ".mdx"]
    .map((ext) => base + ext)
    .find((file) => existsSync(file));
}

/** Starlight's heading ids: github-slugger on the heading text. */
function slug(heading: string): string {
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
});

describe("links into apps/docs", () => {
  it("links only pages that exist", () => {
    for (const page of DOCS_PAGES) {
      expect({ page, exists: !!pageFile(page) }).toEqual({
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
      const source = readFileSync(pageFile(page)!, "utf8");
      const ids = [...source.matchAll(/^#{2,6}\s+(.+)$/gm)].map((m) =>
        slug(m[1]),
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
