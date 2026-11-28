# User documentation for SmartC Studio — design

## Intent

The Studio is feature-complete, but it is hard to get into for newcomers. It
needs user documentation that is easy to understand and easy to navigate, plus
a few aids inside the Studio that lead people to it at the moment they are
stuck. The text documentation comes first; YouTube tutorials follow later and
are built on top of it (a tutorial page doubles as the video's script, and the
video is embedded back into the page).

## Readers

Newcomers come with different backgrounds, so the docs have several entry
paths that converge on one shared core:

| Reader | Knows | Entry point |
|---|---|---|
| Signum user/dev, new to SmartC | Signum, accounts, SIGNA, testnet | Quick start directly |
| Developer new to Signum | Programming (maybe Solidity/JS) | "Signum & AT concepts for developers", then quick start |
| Complete beginner | Little programming or blockchain | "Start here" primer, then concepts, then quick start |

The landing page asks "Where are you coming from?" and routes each reader to
their path.

## Goals

- A newcomer can go from zero to a deployed testnet contract by following one
  page (the quick start), using the Studio's own write → test → simulate →
  deploy flow.
- Every Studio area has a page explaining what it is for, how its model works,
  and how to do the common tasks.
- People stuck inside the Studio reach the right page in one click.
- Tutorial pages are structured so they can be turned into videos with little
  rework.
- The structure allows translations later without restructuring.

## Non-goals

- Translations now. English only; the UI's 9 locales are not mirrored yet.
- A SmartC language reference. The SmartC repo (deleterium/SmartC) owns the
  language; the docs link to it and to the in-editor hover docs, and cover only
  what a Studio user needs (the patterns the starter and tutorials use).
- Contributor/developer docs (architecture, releasing). `README.md` and the
  existing specs stay as they are.
- An interactive UI tour / coach marks.

## Anti-goals

- Docs that read like a feature list or reference dump. Every page answers
  "what do I want to do?" first.
- Duplicated sources of truth: the existing `docs/assistant.md` and
  `docs/git-sync.md` move into the docs site and are not kept in two places.
- Screenshot-heavy pages that go stale with every UI tweak. Screenshots only
  where orientation genuinely needs them.

## Constraints

- Monorepo: bun workspaces + turbo (`apps/*`, `packages/*`). The Studio is
  deployed on Vercel.
- The Studio already has a `?` help pattern (`simulator/ui/simulator-help.tsx`,
  `testbed/ui/devtools-help.tsx`): a tooltip with a few sentences of the
  area's model. Contextual links extend this pattern rather than adding a
  second one.
- The home page has "How it works" (write/test/simulate/deploy) and a Learn
  rail driven by `features/home/learn-content.ts`, which already declares
  `guide` and `example` kinds for a future Learning Hub.
- All UI strings go through i18n (`t()` keys, 9 locales,
  consistency tests). New UI strings need keys in every locale.
- The bundled `examples/*.smart.c` are real-world contracts (VeridiBloc etc.)
  and too complex for a first tutorial.

## Approaches

1. **Docs inside the Studio (Learning Hub at `/learn`).** Bundled Markdown,
   offline, deep-linkable from each area. Rejected: not indexed by search
   engines, awkward to link from YouTube, and navigation/search/rendering
   would have to be built by hand.
2. **Separate docs site only.** Mature tooling, searchable, linkable. Rejected
   on its own: the Studio stays exactly as hard to enter as today.
3. **Separate docs site + in-Studio aids. (Chosen.)** One source of truth on
   the docs site; the Studio links into it from where people get stuck and
   offers a way to start from a working example. Picked because it addresses
   both halves of the problem — explanation and the moment of being stuck —
   without building a docs engine.

## Design

### Docs site

- New workspace `apps/docs`, built with **Starlight** (Astro). Call: Starlight
  gives sidebar, full-text search (Pagefind, offline/static), code highlighting,
  asides, tabs, and built-in i18n routing for later translations, and builds to
  static files. VitePress would also work; Starlight's i18n and component set
  fit the multi-path structure better.
- Deployed as its own Vercel project, static output, on a subdomain next to
  the Studio: **`https://docs.smartc-studio.signum-network.dev`**. This URL
  is final — video descriptions will link to it.
- **The docs describe the released Studio.** Docs are written on
  `development` alongside code and deploy from `main` (production branch of
  the docs Vercel project), so they go live with each Studio release.
  `apps/docs` joins `turbo run build` and the release script's build gate, so
  a broken docs build blocks a release. In-Studio "Read more" links therefore
  only ever point at pages that ship in the same release.
- SmartC syntax highlighting: C highlighting is acceptable for v1.

### Look: the Studio's own climates

The owner's requirement: the docs look as close to the Studio as possible,
with the same themes.

- The four climates (Nexus, Dawn, Solaris, Terminal; default Nexus) get one
  source shared by both apps: a workspace package `packages/climates` holding
  the palette CSS (today in `apps/studio/styles/globals.css`) and the climate
  data (today `apps/studio/src/theme/climates.ts`). The Studio imports it
  instead of defining it; nothing about the Studio's look changes.
- The docs map Starlight's colour, font and code variables onto the climate
  tokens, use the Studio's fonts (Exo 2 body, Orbitron display, JetBrains Mono
  code; Terminal is mono throughout) and replace Starlight's light/dark picker
  with a climate picker. Code blocks are coloured per climate from the same
  editor colours Monaco uses.
- The Studio and the docs are on different hosts, so they cannot share
  `localStorage`. Every docs link from the Studio carries the current climate
  (`?climate=<id>`); the docs apply it and remember it.

### Information architecture

```
Start here
  Where are you coming from?          (landing / router)
  What is a Signum smart contract?    (beginner primer)
  Signum & AT concepts for developers (activation, fees/gas, messages,
                                       maps, the tx loop, limits)
Quick start
  Your first contract in 15 minutes   (write → test → simulate → deploy, testnet)
Guides  (task-oriented, one Studio area each)
  Projects & files
  Writing code (editor, compile, lint, gas analysis, hover docs)
  Testing (testbed, test files)
  Simulating & debugging (scenarios, blocks, breakpoints, inspector)
  Deploying (testnet/mainnet, large contracts, watching deployments)
  AI assistant            (from docs/assistant.md — the assistant *is* the
                           MCP relay integration, so this is one guide,
                           not two)
  GitHub sync             (from docs/git-sync.md)
Tutorials  (end-to-end builds; video-ready)
  e.g. a token, a vault/escrow — exact list left to content work
Reference
  Keyboard shortcuts, file types, glossary, FAQ / troubleshooting
```

### Page conventions

- Tutorials and the quick start use a fixed shape: **Goal → What you need →
  Steps → Result → Next**. This is the video script shape; when a video is
  published it is embedded at the top of its page.
- Guides open with "What this is for" and the area's mental model (reuse the
  wording of the in-app `?` help where it exists), then tasks.
- Glossary terms follow `apps/studio/src/i18n/GLOSSARY.md` so docs and UI use
  the same words.

### In-Studio aids

1. **"Read more" in the existing `?` helps.** Each help tooltip gets a link to
   its guide page. Areas without a `?` yet (editor, deploy, project/files,
   assistant, git sync) get one using the same component pattern.
2. **Home page.** "How it works" steps link to the matching quick-start
   section; the Learn rail gets a "Documentation" link and the quick start as
   `guide` entries (the declared-but-unused kind).
3. **"Start with an example."** A way to create a project from a bundled,
   purpose-written beginner contract (with tests and a simulator scenario)
   that the quick start uses. The quick start and this example are written
   together so the steps match exactly.
4. The docs base URL is one constant in the Studio, so links can be retargeted
   (and localized later) in one place.

### Migration of existing docs

`docs/assistant.md` and `docs/git-sync.md` become guide pages in `apps/docs`
and are removed from `docs/` (with any references updated), so there is one
copy.

- The "Developing Studio locally" section of `assistant.md` is contributor
  material; it moves to `README.md`, not into the user docs. *(Call.)*
- `packages/studio-mcp/README.md` (the npm README) keeps its short setup and
  gains a link to the guide; it is not cut down, since that would need a
  package release for no user benefit. *(Call.)*
- The Learn rail renders only `video` and `link` today; showing `guide`
  entries means adding that rendering. *(Call.)*
- Starlight i18n: English at the root, so today's URLs stay stable when
  locales are added. *(Call.)*

## Rollout order

1. Docs site skeleton + deploy, landing page, IA as empty pages.
2. Quick start + beginner example contract + "Start with an example".
3. Guides (migrated ones first), concepts, primer.
4. In-Studio links (`?` "Read more", home page).
5. Reference pages; tutorials as videos get planned.

## Left to the builder

- The beginner example contract itself (small, readable, covers messages,
  a map and sending SIGNA; must compile, lint clean and have passing tests).
- Exact tutorial list beyond the quick start.
- Where "Start with an example" lives in the UI (new-project dialog vs. home).
