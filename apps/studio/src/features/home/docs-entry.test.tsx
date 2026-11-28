import { describe, expect, it, mock } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

// next-themes reports no theme during server rendering; stub the climate so the
// links can be checked for carrying it (see area-help.test.tsx).
mock.module("next-themes", () => ({ useTheme: () => ({ theme: "solaris" }) }));
const { HeroDocsLine, BandDocsButton, HomeFooter } = await import("./docs-entry");

const DOCS = "https://docs.smartc-studio.signum-network.dev";

describe("HeroDocsLine", () => {
  const html = renderToStaticMarkup(<HeroDocsLine />);

  it("points newcomers at the quick start and the docs, in the current climate", () => {
    expect(html).toContain(`href="${DOCS}/quick-start/?climate=solaris"`);
    expect(html).toContain(`href="${DOCS}/?climate=solaris"`);
    expect(html).toContain("Read the quick start");
    expect(html).toContain("Documentation");
  });

  it("opens the docs in a new tab", () => {
    expect(html.match(/target="_blank"/g)?.length).toBe(2);
  });
});

describe("BandDocsButton", () => {
  it("is a named link to the docs", () => {
    const html = renderToStaticMarkup(<BandDocsButton />);
    expect(html).toContain(`href="${DOCS}/?climate=solaris"`);
    expect(html).toContain("Documentation");
  });
});

describe("HomeFooter", () => {
  it("links the docs and the privacy policy", () => {
    const html = renderToStaticMarkup(<HomeFooter />);
    expect(html).toContain(`href="${DOCS}/?climate=solaris"`);
    expect(html).toContain(`href="${DOCS}/privacy/?climate=solaris"`);
    expect(html).toContain("Privacy");
  });
});
