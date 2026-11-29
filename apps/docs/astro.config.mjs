// @ts-check
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import starlight from "@astrojs/starlight";
import starlightLinksValidator from "starlight-links-validator";
import { climateCodeThemes, codeThemeSelector } from "./src/lib/code-themes.ts";
import { sidebarLabel, starlightLocales } from "./src/lib/locales.ts";

// https://astro.build/config
export default defineConfig({
  // Final: video descriptions link here. Changing it breaks published links.
  site: "https://docs.smartc-studio.signum-network.dev",
  markdown: {
    // `## Überschrift {#english-slug}`: translated headings keep the English
    // anchor, so the Studio's and the pages' `#anchor` links work in every language.
    processor: satteri({ features: { headingAttributes: true } }),
  },
  integrations: [
    starlight({
      title: "SmartC Studio Docs",
      favicon: "/favicon.svg",
      // The Studio's climates instead of Starlight's light/dark (see src/styles/climate.css).
      // Fonts are bundled, not fetched from Google (see the privacy page).
      customCss: ["@smartc-studio/climates/fonts.css", "./src/styles/climate.css"],
      components: {
        ThemeProvider: "./src/components/ClimateProvider.astro",
        ThemeSelect: "./src/components/ClimateSelect.astro",
      },
      expressiveCode: {
        themes: climateCodeThemes(),
        themeCssSelector: codeThemeSelector,
        useStarlightDarkModeSwitch: false,
        useStarlightUiThemeColors: false,
        styleOverrides: { borderColor: "var(--border-1)" },
      },
      // English lives at the root, so its URLs stay put; the Studio's other
      // eight languages each get a folder (see src/lib/locales.ts).
      defaultLocale: "root",
      locales: starlightLocales(),
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/ohager/signum-smartc-scd" },
      ],
      // A translated page linking into English (or another language) fails the build.
      plugins: [starlightLinksValidator({ errorOnInconsistentLocale: true })],
      sidebar: [
        {
          ...sidebarLabel("startHere"),
          items: [
            { ...sidebarLabel("landing"), slug: "index" },
            { slug: "start-here/what-is-a-smart-contract" },
            { slug: "start-here/concepts" },
          ],
        },
        { ...sidebarLabel("quickStart"), items: [{ slug: "quick-start" }] },
        {
          ...sidebarLabel("guides"),
          items: [
            { slug: "guides/projects-and-files" },
            { slug: "guides/writing-code" },
            { slug: "guides/testing" },
            { slug: "guides/simulating" },
            { slug: "guides/sandbox" },
            { slug: "guides/deploying" },
            { slug: "guides/calling-contracts" },
            { slug: "guides/ai-assistant" },
            { slug: "guides/github-sync" },
            { slug: "guides/self-hosting" },
          ],
        },
        {
          ...sidebarLabel("reference"),
          items: [
            { slug: "reference/shortcuts" },
            { slug: "reference/file-types" },
            { slug: "reference/glossary" },
            { slug: "reference/faq" },
            { slug: "reference/resources" },
            { slug: "privacy" },
          ],
        },
      ],
    }),
  ],
});
