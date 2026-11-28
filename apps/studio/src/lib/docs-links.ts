/**
 * Every link from the Studio into the docs site goes through here.
 *
 * The docs describe the released Studio and deploy with it, so the pages
 * linked below ship in the same release. `docs-links.test.ts` checks each page
 * and anchor against `apps/docs/src/content/docs`: renaming a docs page without
 * updating this file fails the build instead of 404-ing in production.
 */

/** Final: video descriptions link here too. */
export const DOCS_BASE_URL = "https://docs.smartc-studio.signum-network.dev";

/** The pages the Studio links. `""` is the landing page. */
export const DOCS_PAGES = [
  "",
  "quick-start",
  "guides/projects-and-files",
  "guides/writing-code",
  "guides/testing",
  "guides/simulating",
  "guides/sandbox",
  "guides/deploying",
  "guides/calling-contracts",
  "guides/ai-assistant",
  "guides/github-sync",
  "privacy",
] as const;

export type DocsPage = (typeof DOCS_PAGES)[number];

/** Section anchors the Studio links, by page. */
export const DOCS_ANCHORS = {
  "quick-start": ["write", "test", "simulate", "deploy"],
} as const satisfies Partial<Record<DocsPage, readonly string[]>>;

/**
 * A docs URL. The climate travels as `?climate=<id>` because the Studio and
 * the docs are on different hosts and cannot share `localStorage`.
 */
export function docsUrl(
  page: DocsPage,
  opts: { anchor?: string; climate?: string } = {},
): string {
  const path = page ? `/${page}/` : "/";
  const query = opts.climate
    ? `?climate=${encodeURIComponent(opts.climate)}`
    : "";
  const hash = opts.anchor ? `#${opts.anchor}` : "";
  return `${DOCS_BASE_URL}${path}${query}${hash}`;
}
