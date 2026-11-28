// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightLinksValidator from "starlight-links-validator";

// https://astro.build/config
export default defineConfig({
  // Final: video descriptions link here. Changing it breaks published links.
  site: "https://docs.smartc-studio.signum-network.dev",
  integrations: [
    starlight({
      title: "SmartC Studio Docs",
      favicon: "/favicon.svg",
      // English lives at the root, so today's URLs stay put when translations arrive.
      defaultLocale: "root",
      locales: { root: { label: "English", lang: "en" } },
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/ohager/signum-smartc-scd" },
      ],
      plugins: [starlightLinksValidator()],
      sidebar: [
        {
          label: "Start here",
          items: [
            { label: "Where are you coming from?", slug: "index" },
            { slug: "start-here/what-is-a-smart-contract" },
            { slug: "start-here/concepts" },
          ],
        },
        { label: "Quick start", items: [{ slug: "quick-start" }] },
        {
          label: "Guides",
          items: [
            { slug: "guides/projects-and-files" },
            { slug: "guides/writing-code" },
            { slug: "guides/testing" },
            { slug: "guides/simulating" },
            { slug: "guides/deploying" },
            { slug: "guides/ai-assistant" },
            { slug: "guides/github-sync" },
          ],
        },
        {
          label: "Reference",
          items: [
            { slug: "reference/shortcuts" },
            { slug: "reference/file-types" },
            { slug: "reference/glossary" },
            { slug: "reference/faq" },
          ],
        },
      ],
    }),
  ],
});
