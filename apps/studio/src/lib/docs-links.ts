/**
 * Every link from the Studio into the docs site goes through here.
 *
 * The docs describe the released Studio and deploy with it, so the pages
 * linked below ship in the same release. `docs-links.test.ts` checks each page
 * and anchor against `apps/docs/src/content/docs`: renaming a docs page without
 * updating this file fails the build instead of 404-ing in production. The
 * same test checks each page's translation in every Studio locale.
 */

import type { LocaleId } from "@/i18n/locales";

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
 * The docs' URL segment for a Studio locale: English at the root, every other
 * language under its lower-cased tag (`pt-BR` → `/pt-br/`), as Starlight serves it.
 */
export function docsLocalePrefix(locale: LocaleId = "en"): string {
  return locale === "en" ? "" : `/${locale.toLowerCase()}`;
}

/**
 * A docs URL, in the Studio's language. The climate travels as
 * `?climate=<id>` because the Studio and the docs are on different hosts and
 * cannot share `localStorage`. Anchors are the English ones in every language.
 */
export function docsUrl(
  page: DocsPage,
  opts: { anchor?: string; climate?: string; locale?: LocaleId } = {},
): string {
  const path = docsLocalePrefix(opts.locale) + (page ? `/${page}/` : "/");
  const query = opts.climate
    ? `?climate=${encodeURIComponent(opts.climate)}`
    : "";
  const hash = opts.anchor ? `#${opts.anchor}` : "";
  return `${DOCS_BASE_URL}${path}${query}${hash}`;
}
