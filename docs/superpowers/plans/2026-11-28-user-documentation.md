# User Documentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Starlight docs site at `https://docs.smartc-studio.signum-network.dev` that looks like the Studio (same four climates), with a quick start, guides, concepts and reference — and Studio aids (`?` links, home page links, "Start with an example") that lead into it.

**Architecture:** The climates move into a shared workspace package that both apps consume. `apps/docs` is a static Starlight site whose colour/font/code variables point at the climate tokens. The Studio gets one docs-link module (base URL, typed page slugs, climate query param) used by every link; a test checks that every slug it links exists as a docs page.

**Tech Stack:** bun workspaces + turbo, Astro + Starlight (+ `starlight-links-validator`), Expressive Code (Starlight's built-in), React 19 + next-themes (Studio), `bun:test`.

**Spec:** `docs/superpowers/specs/2026-11-28-user-documentation-design.md`

## Global Constraints

- Docs URL, final: `https://docs.smartc-studio.signum-network.dev` (Astro `site`, Studio `DOCS_BASE_URL`).
- Docs are English only; Starlight configured with English at the root (no `/en/` prefix) so URLs stay stable when locales are added.
- Climates: ids `nexus`, `dawn`, `solaris`, `terminal`, picker order as listed, default `nexus`. Dawn is the only light climate.
- Fonts: Exo 2 (body), Orbitron (display/headings), JetBrains Mono (code); Terminal uses JetBrains Mono for everything.
- Docs links from the Studio carry `?climate=<id>`.
- New Studio UI strings: keys in `en` plus every locale under `apps/studio/src/i18n/locales/*`, following `apps/studio/src/i18n/GLOSSARY.md`; run `bun run --cwd apps/studio i18n:types` after adding keys.
- Pin exact versions for new dependencies (resolve the current stable at install time; write the exact version into `package.json`).
- Tutorial/quick-start page shape: **Goal → What you need → Steps → Result → Next**. Guide page shape: "What this is for" + the area's mental model first, then tasks.
- Glossary terms in docs follow `apps/studio/src/i18n/GLOSSARY.md`.
- No interactive UI tour; no SmartC language reference (link to https://github.com/deleterium/SmartC and the editor hover docs instead).
- Every statement in a docs page about Studio behaviour is checked against the code or the running Studio (`bun run --cwd apps/studio dev`), never written from memory.

## Review Focus

1. A docs link from the Studio whose page was renamed or deleted → must fail a test, not 404 in production. (Task 4: `docs-links.test.ts` checks every slug and anchor against `apps/docs/src/content/docs`.)
2. `?climate=` with an unknown or empty value, or no `localStorage` (private window, blocked storage) → docs fall back to the stored climate, then `nexus`, and never throw. (Task 3: `climate.test.ts`.)
3. First paint on the docs in a non-default climate → no flash of Nexus before the stored climate applies. (Task 3: inline head script; manual check in the verify step.)
4. Dawn (light) in the docs → Starlight's own light-mode styles apply too (`data-theme="light"`), so asides, badges and images stay readable. (Task 3: `climateBase` test + visual check.)
5. A compiler or testbed upgrade that breaks the bundled example contract → must fail a test before release. (Task 6: the example compiles in `bun test`; the Studio test run is checked manually.)

---

### Task 1: Shared climates package

Move the climate palette and data out of the Studio into `packages/climates`, unchanged in effect.

**Files:**
- Create: `packages/climates/package.json` (name `@smartc-studio/climates`, `private: true`, `type: module`, `exports`: `"."` → `./src/climates.ts`, `"./climates.css"` → `./climates.css`)
- Create: `packages/climates/climates.css` — the four `:root, [data-theme="nexus"]` … blocks cut from `apps/studio/styles/globals.css:22-114` (all tokens incl. Terminal's `--font-body`), each selector extended with `[data-climate="<id>"]` (Nexus keeps `:root` too).
- Create: `packages/climates/src/climates.ts` — moved from `apps/studio/src/theme/climates.ts`
- Move: `apps/studio/src/theme/climates.test.ts` → `packages/climates/src/climates.test.ts`
- Create: `packages/climates/src/climates-css.test.ts`
- Modify: `apps/studio/styles/globals.css` (replace the cut blocks with `@import "@smartc-studio/climates/climates.css";` after the Tailwind import), `apps/studio/package.json` (dependency `"@smartc-studio/climates": "workspace:*"`), every importer of `@/theme/climates` (grep) → `@smartc-studio/climates`. Delete `apps/studio/src/theme/climates.ts`.

**Interfaces:**
- Produces: `@smartc-studio/climates` exporting `ClimateId`, `Climate`, `ClimateEditorColours`, `CLIMATES`, `CLIMATE_IDS`, `DEFAULT_CLIMATE`, `climateById` (unchanged signatures); `@smartc-studio/climates/climates.css` defining every token for `[data-theme=<id>]` and `[data-climate=<id>]`.

- [ ] **Step 1: Write the failing test** `climates-css.test.ts`:

```ts
it("defines every climate for both the Studio and the docs selector", () => {
  const css = readFileSync(new URL("../climates.css", import.meta.url), "utf8");
  for (const id of CLIMATE_IDS) {
    expect(css).toContain(`[data-theme="${id}"]`);
    expect(css).toContain(`[data-climate="${id}"]`);
  }
});
it("gives every climate the same token names", () => { /* parse each block's --names; all sets equal to nexus's */ });
```

- [ ] **Step 2:** `bun test packages/climates` → FAIL (files missing).
- [ ] **Step 3:** Create the package, move code and CSS as listed, update imports, `bun install`. If the Studio's CSS pipeline (`build.ts` / Tailwind) does not resolve the package specifier in `@import`, use the relative path `../../../packages/climates/climates.css` instead — same file, no copy.
- [ ] **Step 4:** `bun test` (root) → all pass; `bun run --cwd apps/studio build` → succeeds.
- [ ] **Step 5: Visual check.** Before the move (on the parent commit) and after, screenshot the Studio home page in all four climates (`bun run --cwd apps/studio dev`, theme switch). Screenshots must be identical.
- [ ] **Step 6: Commit** `refactor(climates): share the climate palette as a workspace package`

---

### Task 2: Docs site skeleton, deploy gate and information architecture

**Files:**
- Create: `apps/docs/` via Starlight's template (`bun create astro@latest apps/docs -- --template starlight --no-install --no-git`), then trim the sample content.
- Modify: `apps/docs/package.json` (name `@signum-smartc-scd/docs`, `build: "astro build"`, `dev: "astro dev"`), `apps/docs/astro.config.mjs`
- Create: one stub page per IA entry under `apps/docs/src/content/docs/` (each: frontmatter `title`, `description`; body one sentence "Coming soon." plus, for guides, the heading skeleton of its page shape):
  - `index.mdx` (landing), `start-here/what-is-a-smart-contract.md`, `start-here/concepts.md`
  - `quick-start.md` with the four headings `## Write`, `## Test`, `## Simulate`, `## Deploy`
  - `guides/projects-and-files.md`, `guides/writing-code.md`, `guides/testing.md`, `guides/simulating.md`, `guides/deploying.md`, `guides/ai-assistant.md`, `guides/github-sync.md`
  - `reference/shortcuts.md`, `reference/file-types.md`, `reference/glossary.md`, `reference/faq.md`
- Modify: `scripts/release.ts` (after the Studio build: `io.run("bun run --cwd apps/docs build")`), `scripts/release.test.ts`
- Modify: `README.md` — a short "Documentation" section: where it lives, `bun run --cwd apps/docs dev`, that docs deploy from `main` with releases.

**`astro.config.mjs` decisions:** `site: "https://docs.smartc-studio.signum-network.dev"`; Starlight `title: "SmartC Studio Docs"`; `defaultLocale: "root"` with `locales: { root: { label: "English", lang: "en" } }`; sidebar groups in this order: Start here (landing, primer, concepts), Quick start, Guides (order as listed above), Reference; social link to the GitHub repo; `starlight-links-validator` plugin enabled (broken internal links fail the build).

**Interfaces:**
- Produces: page slugs exactly as the file paths above without extension (`quick-start`, `guides/writing-code`, …); `index` is the root. Task 4 links these.

- [ ] **Step 1: Write the failing test** in `scripts/release.test.ts`, inside "bumps, verifies, commits and tags": `expect(w.log).toContain("bun run --cwd apps/docs build");` and assert it runs after the Studio build (index order in `w.log`).
- [ ] **Step 2:** `bun test scripts/release.test.ts` → FAIL.
- [ ] **Step 3:** Scaffold, configure, add stubs and the release step. Add `node_modules`, `dist`, `.astro` of `apps/docs` to `.gitignore` if the root one does not cover them.
- [ ] **Step 4:** `bun test scripts/release.test.ts` → PASS; `bun run --cwd apps/docs build` → succeeds, links validator reports no errors; `bun run build` (turbo, root) builds both apps.
- [ ] **Step 5:** `bun run --cwd apps/docs dev`, open it: sidebar shows the four groups in order; search finds "Quick start".
- [ ] **Step 6: Commit** `feat(docs): scaffold the Starlight docs site`

---

### Task 3: Docs wear the Studio's climates

**Files:**
- Modify: `apps/docs/package.json` (dependency `@smartc-studio/climates: workspace:*`), `apps/docs/astro.config.mjs` (`customCss`, `components` overrides, `expressiveCode` config, Google Fonts `<link>` in `head` for the same families/weights as `apps/studio/styles/globals.css:1`)
- Create: `apps/docs/src/styles/climate.css` — imports `@smartc-studio/climates/climates.css`; maps Starlight variables to climate tokens under `[data-climate]`: `--sl-color-bg` → `--bg`, `--sl-color-bg-nav`/`--sl-color-bg-sidebar` → `--bg2`, `--sl-color-text` → `--text`, `--sl-color-gray-*` ramp from `--text`→`--dim`→`--bg2` via `color-mix`, `--sl-color-accent(-low/-high)` → `--accent-1`/`--accent-2`/`--accent-3`, `--sl-color-hairline*` → `--border-1`/`--border-2`; `--sl-font` → `var(--font-body, "Exo 2", …)`, `--sl-font-mono` → JetBrains Mono; headings in Orbitron. Match the Studio's look (grid background `--grid-line`, bracketed panels) where Starlight's markup allows it, without forking Starlight components beyond the overrides below.
- Create: `apps/docs/src/lib/climate.ts`, `apps/docs/src/lib/climate.test.ts`
- Create: `apps/docs/src/components/ClimateSelect.astro` (overrides Starlight `ThemeSelect`: a select with the four climate labels from `CLIMATES`), `apps/docs/src/components/ClimateProvider.astro` (overrides Starlight `ThemeProvider`: inline, render-blocking script that applies the climate before first paint)
- Create: `apps/docs/src/lib/code-themes.ts` — builds one Expressive Code theme per climate from `Climate.editor` (and `base` for dark/light), selected via `themeCssSelector: (theme) => \`[data-climate="${theme.name}"]\``

**Interfaces:**
- Consumes: `CLIMATES`, `CLIMATE_IDS`, `DEFAULT_CLIMATE`, `ClimateId`, `climateById` from Task 1.
- Produces (in `apps/docs/src/lib/climate.ts`):
  - `resolveClimate(search: string, stored: string | null): ClimateId` — the `climate` query param if it is a known id, else `stored` if known, else `DEFAULT_CLIMATE`.
  - `climateBase(id: ClimateId): "light" | "dark"` — `"light"` only for `dawn`.
  - `STORAGE_KEY = "smartc-docs-climate"`.
- Provider script behaviour: read `localStorage[STORAGE_KEY]` inside try/catch (null on failure), `resolveClimate(location.search, stored)`, set `document.documentElement.dataset.climate = id` and `dataset.theme = climateBase(id)` (Starlight's own light/dark styles), write the id back to storage (try/catch). The picker does the same on change. The script inlines the logic (no module import before paint); `climate.test.ts` tests the exported functions the script mirrors, and a test asserts the script source contains each `CLIMATE_IDS` entry so the two cannot drift.

- [ ] **Step 1: Write the failing tests** `climate.test.ts`:

```ts
expect(resolveClimate("?climate=solaris", "dawn")).toBe("solaris");
expect(resolveClimate("?climate=aurora", "dawn")).toBe("dawn");
expect(resolveClimate("?climate=", null)).toBe("nexus");
expect(resolveClimate("", "terminal")).toBe("terminal");
expect(resolveClimate("", "garbage")).toBe("nexus");
expect(climateBase("dawn")).toBe("light");
for (const id of ["nexus", "solaris", "terminal"] as const) expect(climateBase(id)).toBe("dark");
// provider script lists every climate id
```

- [ ] **Step 2:** `bun test apps/docs` → FAIL.
- [ ] **Step 3:** Implement `climate.ts`, the CSS mapping, the two overrides, code themes, fonts.
- [ ] **Step 4:** `bun test apps/docs` → PASS; `bun run --cwd apps/docs build` → succeeds.
- [ ] **Step 5: Visual check** (dev server, desktop and 375px width): for each climate, the docs page and the Studio home page side by side show the same background, text, accent and fonts; a SmartC code block uses the Studio editor's keyword/string/comment colours; `?climate=dawn` applies Dawn and persists after reload without the param; reload in Solaris shows no Nexus flash; with site data blocked the page still renders in Nexus and the picker works.
- [ ] **Step 6: Commit** `feat(docs): use the Studio's climates`

---

### Task 4: Docs links from the Studio's areas

**Files:**
- Create: `apps/studio/src/lib/docs-links.ts`, `apps/studio/src/lib/docs-links.test.ts`
- Create: `apps/studio/src/components/ui/area-help.tsx`, `apps/studio/src/components/ui/area-help.test.tsx`
- Modify: `apps/studio/src/features/simulator/ui/simulator-help.tsx`, `apps/studio/src/features/testbed/ui/devtools-help.tsx` (render through `AreaHelp`; content unchanged)
- Modify: `apps/studio/src/features/smartc-editor/smartc-editor.tsx` (toolbar: `AreaHelp` → `guides/writing-code`), `apps/studio/src/pages/deploy/deploy-page.tsx` (header: `AreaHelp` → `guides/deploying`), `apps/studio/src/features/assistant/ui/connect-dialog.tsx` and `apps/studio/src/features/git-sync/import-dialog.tsx`, `link-dialog.tsx` (a "Read the guide ↗" `DocsLink` in the dialog description → `guides/ai-assistant` / `guides/github-sync`)
- Modify: locales (`common.json`: `docs.readGuide` "Read the guide", `docs.openGuide` "Click to open the guide"; area tooltip texts for editor and deploy in their area files: one-line mental model each)

**Interfaces:**
- Consumes: page slugs from Task 2; `ClimateId` from Task 1; `useTheme` from `next-themes`.
- Produces:
  - `DOCS_BASE_URL = "https://docs.smartc-studio.signum-network.dev"`
  - `type DocsPage = "" | "quick-start" | "guides/projects-and-files" | "guides/writing-code" | "guides/testing" | "guides/simulating" | "guides/deploying" | "guides/ai-assistant" | "guides/github-sync" | "start-here/concepts" | "reference/faq"` (`""` = landing)
  - `DOCS_ANCHORS: Partial<Record<DocsPage, readonly string[]>>` — `{ "quick-start": ["write", "test", "simulate", "deploy"] }`
  - `docsUrl(page: DocsPage, opts?: { anchor?: string; climate?: string }): string` → `${DOCS_BASE_URL}/${page}${page ? "/" : ""}?climate=…#anchor` (query only when `climate` given)
  - `useDocsUrl(page: DocsPage, anchor?: string): string` — `docsUrl` with the current next-themes theme
  - `DocsLink({ page, anchor?, children })` — `<a target="_blank" rel="noreferrer">` with `useDocsUrl`
  - `AreaHelp({ label: string; docsPage: DocsPage; children: ReactNode })` — the existing `?` tooltip pattern; the trigger is a link (`DocsLink`) instead of a button, so clicking/Enter opens the guide; tooltip content is `children` plus a muted last line `t("common.docs.openGuide")`.

- [ ] **Step 1: Write the failing tests.**
  `docs-links.test.ts`:
  ```ts
  expect(docsUrl("guides/testing")).toBe("https://docs.smartc-studio.signum-network.dev/guides/testing/");
  expect(docsUrl("", { climate: "dawn" })).toBe("https://docs.smartc-studio.signum-network.dev/?climate=dawn");
  expect(docsUrl("quick-start", { anchor: "deploy", climate: "solaris" })).toBe(".../quick-start/?climate=solaris#deploy");
  it("links only pages that exist in apps/docs", ...)   // each non-empty DocsPage has src/content/docs/<page>.md or .mdx
  it("links only anchors that exist", ...)             // each DOCS_ANCHORS entry matches a `## <Heading>` whose slug equals it
  ```
  `area-help.test.tsx`: renders `AreaHelp` with `docsPage="guides/testing"` under a next-themes provider set to `terminal`; the trigger is an `<a>` whose `href` ends with `/guides/testing/?climate=terminal`, has `target="_blank"` and the given `aria-label`.
- [ ] **Step 2:** `bun test apps/studio/src/lib/docs-links.test.ts apps/studio/src/components/ui/area-help.test.tsx` → FAIL.
- [ ] **Step 3:** Implement; refactor the two existing helps; add the new helps and dialog links; add locale keys in all locales; `bun run --cwd apps/studio i18n:types`.
- [ ] **Step 4:** `bun test` (root) → PASS (including i18n consistency and key-type tests).
- [ ] **Step 5:** In the running Studio, hover and click each of the six entry points; each opens the right page with the current climate.
- [ ] **Step 6: Commit** `feat(studio): link each area to its guide`

---

### Task 5: Home page leads into the docs

**Files:**
- Modify: `apps/studio/src/features/home/how-it-works.tsx` (each step card becomes a `DocsLink` to `quick-start` with anchor `step.id`)
- Modify: `apps/studio/src/features/home/learn-content.ts` (`LearnEntry` gains `docsPage?: DocsPage`; add entries `docs` (kind `guide`, page `""`) and `quick-start` (kind `guide`, page `quick-start`) first in `LEARN_CONTENT`; export `railGuides()`, `MAX_RAIL_GUIDES = 3`), `learn-content.test.ts`
- Modify: `apps/studio/src/features/home/learn-rail.tsx` (guides render above the videos, styled like the link list, via `DocsLink`)
- Modify: `apps/studio/src/i18n/locales/*/home.json` (`learn.docs.title/blurb`, `learn.quick-start.title/blurb`)

**Interfaces:**
- Consumes: `DocsPage`, `DocsLink`, `DOCS_ANCHORS` from Task 4.
- Produces: `railGuides(entries?: readonly LearnEntry[]): LearnEntry[]` — `kind === "guide"`, declared order, capped at `MAX_RAIL_GUIDES`.

- [ ] **Step 1: Write the failing tests** in `learn-content.test.ts`: every `guide` entry has a `docsPage` (`!== undefined`); `railGuides` caps at `MAX_RAIL_GUIDES` and keeps order; a test that every `how-it-works` step id is in `DOCS_ANCHORS["quick-start"]` (export `STEPS` ids as `HOW_IT_WORKS_STEPS` from `how-it-works.tsx` for this).
- [ ] **Step 2:** run → FAIL. **Step 3:** implement + locale keys + `i18n:types`. **Step 4:** `bun test` → PASS.
- [ ] **Step 5:** Home page in the running Studio: the four step cards and the two guide entries open the right docs locations; layout unchanged at desktop and small-screen widths.
- [ ] **Step 6: Commit** `feat(home): lead into the docs from How it works and the Learn rail`

---

### Task 6: "Start with an example" project

A purpose-written beginner contract the quick start builds on.

**Files:**
- Create: `apps/studio/src/features/project/example-project.ts`, `example-project.test.ts`
- Modify: `apps/studio/src/features/project/new-project-dialog.tsx` (`ProjectType` adds `"example"`, listed first in the select; creates all example files in the new folder and opens the contract), locales `project.json` (`newProject.example`, `newProject.exampleDescription`)

**The example: "Tip Jar"** (file base name `tip-jar`). Behaviour:
- Anyone sends SIGNA to the contract; the amount above the activation amount is a tip. The contract records the running total per sender in a map (`key1` = 1, `key2` = sender id) and a contract variable `totalTips`.
- The creator sends a message with method code `1` (`WITHDRAW`) to receive the whole balance; the same message from anyone else is ignored (no state change).
- Files: `tip-jar.smart.c` (the dispatch pattern of `smartcStarter`, heavily commented for beginners), `tip-jar.test.ts` (testbed tests: a tip is recorded per sender and in `totalTips`; the creator's withdraw sends the balance; a stranger's withdraw changes nothing), `tip-jar.scenario.json` (activation, two tips from different senders, a creator withdraw — usable in the simulator as-is), `README.md` (two short paragraphs: what it does, link to `docs/quick-start`).

**Interfaces:**
- Consumes: `FileTypes` (`filetype-icons.tsx`), `useFileSystem().addFile(folderId, name, type, content)`, `uniqueName`.
- Produces: `EXAMPLE_FILES: readonly { name: string; type: FileTypes; content: string }[]` (contract first) and `EXAMPLE_ENTRY = "tip-jar.smart.c"`. Task 7 quotes these files verbatim.

- [ ] **Step 1: Write the failing tests** `example-project.test.ts`: the file names are exactly `tip-jar.smart.c`, `tip-jar.test.ts`, `tip-jar.scenario.json`, `README.md` with matching `FileTypes`; `new SmartC({ language: "C", sourceCode }).compile()` does not throw for the contract; the scenario parses as JSON and is accepted by the simulator's scenario parser (`features/simulator/scenario/scenario-io.ts`); the test file imports `./tip-jar.smart.c?raw`.
- [ ] **Step 2:** run → FAIL. **Step 3:** write the contract, tests, scenario, README and the dialog option. **Step 4:** `bun test` → PASS.
- [ ] **Step 5: Verify in the Studio** (by hand or through the smartc-studio MCP tools: `compile`, `lint`, `analyze_gas`, `run_tests`): create the example project; compile clean, lint clean, all three tests green; the simulator runs the scenario to the end and the map/balance match the tests.
- [ ] **Step 6: Commit** `feat(project): start a new project from the Tip Jar example`

---

### Task 7: Quick start page

**Files:** Modify `apps/docs/src/content/docs/quick-start.md`.

Content: "Your first contract in 15 minutes" on Testnet, shape Goal → What you need (a browser, a Signum testnet account with some test SIGNA and a wallet such as XT Wallet — link the faucet/how-to from `https://docs.signum.network/signum`) → Steps → Result → Next. Steps follow the four headings `## Write`, `## Test`, `## Simulate`, `## Deploy` (anchors Task 4/5 link to — keep them):
- Write: New project → "Start with an example", tour of `tip-jar.smart.c` (quote short excerpts from `EXAMPLE_FILES`), compile.
- Test: open `tip-jar.test.ts`, run, read results; change one expectation to see a failure.
- Simulate: open the scenario, step through blocks, watch `totalTips` and the map.
- Deploy: deploy page on Testnet, what each parameter means at beginner level, find the contract afterwards.
- Next: links to the guides of each step and to `start-here/concepts`.

Screenshots: at most one per step, only where locating a control is otherwise hard; stored under `apps/docs/src/assets/quick-start/`, taken in Nexus.

- [ ] **Step 1:** Write the page.
- [ ] **Step 2: Walk it** in the running Studio exactly as written, from an empty workspace, through a real Testnet deployment by the owner or with the owner's testnet account (agents never handle wallets — hand this step to the owner). Fix every mismatch.
- [ ] **Step 3:** `bun run --cwd apps/docs build` → succeeds (links validator clean); `bun test apps/studio/src/lib/docs-links.test.ts` → PASS (anchors still present).
- [ ] **Step 4: Commit** `docs: quick start`

---

### Task 8: Move the existing feature docs into the site

**Files:**
- Modify: `apps/docs/src/content/docs/guides/ai-assistant.md` ← content of `docs/assistant.md` without "Developing Studio locally"; `guides/github-sync.md` ← `docs/git-sync.md`. Add "What this is for" + mental-model opening per guide shape; keep the rest.
- Modify: `README.md` (new "Developing Studio locally with the assistant relay" section ← that section of `docs/assistant.md`)
- Modify: `packages/studio-mcp/README.md` (one line linking `https://docs.smartc-studio.signum-network.dev/guides/ai-assistant/`; nothing removed)
- Delete: `docs/assistant.md`, `docs/git-sync.md`; update every reference (`grep -rn "docs/assistant.md\|docs/git-sync.md" --exclude-dir=node_modules`), including in-app strings or MCP server instructions if any.

- [ ] **Step 1:** Move and adapt. **Step 2:** grep for the old paths → no hits outside `docs/superpowers/`. **Step 3:** docs build clean; `bun test` → PASS. **Step 4: Commit** `docs: move assistant and GitHub sync guides into the docs site`

---

### Task 9: Area guides

**Files:** Modify `guides/projects-and-files.md`, `guides/writing-code.md`, `guides/testing.md`, `guides/simulating.md`, `guides/deploying.md`.

Each follows the guide shape. Sources to read before writing each (and the running Studio):
- projects-and-files: `features/project/`, `features/home/`, ZIP import/export, file types (`filetype-icons.tsx`), where data is stored (browser) and the Alpha "export regularly" warning from `README.md`.
- writing-code: `features/smartc-editor/` (compile, lint, gas analysis in `features/analysis/`, hover docs, completion), `features/asm-editor/`, `features/doc-editor/` (Markdown files).
- testing: `features/testbed/` (test files, `test-starter.ts`, runner, DevTools debugging — reuse `testbed.devtools.*` wording).
- simulating: `features/simulator/` (reuse the `simulator.help.model.*` wording as the mental model), scenarios, breakpoints, `features/inspector/` (labels, watchlists).
- deploying: `pages/deploy/`, `features/deployment/` (parameters, large contracts, reference search), `features/workflow/` (deployment watch), Testnet vs Mainnet.

- [ ] **Step 1:** One page at a time: read sources → write → check each claim in the running Studio. **Step 2:** docs build clean. **Step 3: Commit** per page or as `docs: area guides`.

---

### Task 10: Start here — landing, primer, concepts

**Files:** Modify `index.mdx`, `start-here/what-is-a-smart-contract.md`, `start-here/concepts.md`.

- `index.mdx`: Starlight splash layout; hero "Build Signum smart contracts in your browser" with a link to the Studio (`https://smartc-studio.signum-network.dev`) and the quick start; a "Where are you coming from?" section of three cards (Starlight `CardGrid`/`LinkCard`): *I know Signum* → quick start; *I'm a developer, new to Signum* → concepts; *I'm new to all of this* → primer.
- primer: what a blockchain account, a transaction and a smart contract are, what SIGNA and Testnet are — no code, ends at concepts.
- concepts: the AT model for developers — activation amount, fees/steps per block, the transaction loop (`getNextTx`), messages and method codes, maps (`key1`/`key2`), contract limits (code/data pages), what a contract cannot do; each concept points to where the Studio shows it. Link the SmartC repo for the language.

- [ ] **Step 1:** Write; facts about the AT VM checked against `https://docs.signum.network/signum` and the SmartC repo docs. **Step 2:** docs build clean. **Step 3: Commit** `docs: start here`

---

### Task 11: Reference pages

**Files:** Modify `reference/shortcuts.md` (from the editor/keybinding code — grep `addCommand`, `keybinding`, `KeyMod`), `reference/file-types.md` (every `FileTypes` entry: extension, purpose, which area opens it, synced by GitHub sync yes/no), `reference/glossary.md` (the English column of `GLOSSARY.md` terms plus AT terms used in the docs, one-line definitions), `reference/faq.md` (troubleshooting collected while writing Tasks 7–10, at least: where are my projects stored, how to back up, why did compile fail, testnet vs mainnet, assistant won't connect → guide link).

- [ ] **Step 1:** Write from the sources. **Step 2:** docs build clean; `bun test` → PASS. **Step 3: Commit** `docs: reference pages`

---

### Task 12: Go live (owner)

Outward-facing; done by the owner, not an agent.

- [ ] Create a Vercel project for `apps/docs` (root directory `apps/docs`, framework Astro, install with bun, production branch `main`).
- [ ] Add the domain `docs.smartc-studio.signum-network.dev` and its DNS record.
- [ ] Cut a Studio release (`bun run release <version> --publish`); confirm the docs build ran in the release gate and the site is live; click through the six Studio entry points against production.
