import { describe, expect, it, mock } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

// next-themes reports no theme during server rendering (it reads the climate
// in the browser), so the climate the Studio is wearing is stubbed at that
// boundary. What is under test is that our links carry it.
let climate = "terminal";
mock.module("next-themes", () => ({ useTheme: () => ({ theme: climate }) }));
const { AreaHelp } = await import("./area-help");
const { DocsLink } = await import("./docs-link");

describe("AreaHelp", () => {
  climate = "terminal";
  const html = renderToStaticMarkup(
    <AreaHelp label="How tests work" docsPage="guides/testing">
      <p>Tests run in the browser.</p>
    </AreaHelp>,
  );

  it("is a link to the area's guide, carrying the current climate", () => {
    expect(html).toContain(
      'href="https://docs.smartc-studio.signum-network.dev/guides/testing/?climate=terminal"',
    );
  });

  it("opens the guide in a new tab", () => {
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
  });

  it("names itself for screen readers", () => {
    expect(html).toContain('aria-label="How tests work"');
  });
});

describe("DocsLink", () => {
  it("links a section of a page in the current climate", () => {
    climate = "dawn";
    const html = renderToStaticMarkup(
      <DocsLink page="quick-start" anchor="test">
        Test
      </DocsLink>,
    );
    expect(html).toContain(
      'href="https://docs.smartc-studio.signum-network.dev/quick-start/?climate=dawn#test"',
    );
    expect(html).toContain(">Test</a>");
  });
});
