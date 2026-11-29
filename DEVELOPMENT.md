# Developing SmartC Studio

How the project is put together, how to run it locally, and how it is tested, built and
released. For how to propose a change, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Stack

- **Runtime, package manager, bundler and test runner:** [Bun](https://bun.sh)
- **Studio:** React 19, Tailwind CSS 4, shadcn/ui (Radix), Monaco editor, Jotai, React Router
- **Signum tooling:** [SmartC compiler](https://github.com/deleterium/SmartC)
  (`smartc-signum-compiler`), `smartc-signum-simulator`,
  [`signum-smartc-testbed`](https://github.com/ohager/signum-smartc-testbed),
  [signumjs](https://github.com/signum-network/signumjs)
- **Documentation:** [Astro](https://astro.build) with [Starlight](https://starlight.astro.build)
- **Monorepo:** Bun workspaces and Turborepo

## Repository layout

```
apps/
  studio/      The Studio itself, a single-page app (React, served and bundled by Bun)
  docs/        The user documentation (Astro + Starlight), in nine languages
packages/
  climates/            The colour themes ("climates") and fonts shared by Studio and docs
  assistant-protocol/  The assistant's tool catalogue and messages, shared by the Studio and the relay
  studio-mcp/          @smartc-studio/mcp, the relay that connects coding agents to the Studio
examples/      Example SmartC contracts
scripts/       The release script
docs/superpowers/  Design notes, specs and implementation plans
```

Inside `apps/studio/src`, each area of the Studio lives in `features/<area>/`
(`smartc-editor`, `testbed`, `simulator`, `deployment`, `inspector`, `assistant`,
`git-sync`, …); `pages/` holds the routes, `components/` the shared UI, `i18n/` the
translations.

## Setup

Requirements: [Bun](https://bun.sh) 1.3 or newer, and Git.

```sh
git clone https://github.com/ohager/signum-smartc-scd.git
cd signum-smartc-scd
bun install
```

`bun install` also sets up a Git hook that runs the tests before every push.

## Run locally

| What          | Command                         | Notes                                                       |
| ------------- | ------------------------------- | ----------------------------------------------------------- |
| Studio        | `bun run --cwd apps/studio dev` | Hot reload. Projects are stored in the browser, per origin. |
| Documentation | `bun run --cwd apps/docs dev`   | Pages are Markdown under `apps/docs/src/content/docs/`.     |

To work on the AI assistant with a local Studio, start the relay with `--dev`, so it accepts
`http://localhost` origins. See [`apps/studio/README.md`](apps/studio/README.md#developing-studio-locally-with-the-relay).

## Test

```sh
bun test                 # everything, from the repository root
bun test apps/studio     # one app or package
```

The tests also guard the translations and the links between Studio and docs (see below).

## Build

```sh
bun run build                       # everything (Turborepo)
bun run --cwd apps/studio build     # the Studio, into apps/studio/dist
bun run --cwd apps/docs build       # the docs, into apps/docs/dist
```

The docs build checks every internal link and fails on a broken one.

## Translations

The Studio and the docs speak English, Deutsch, Português (Brasil), Français, Español,
Italiano, Українська, Русский and 简体中文. English is the source and the fallback. All
languages follow [`apps/studio/src/i18n/GLOSSARY.md`](apps/studio/src/i18n/GLOSSARY.md).

**Studio**

- Texts live in `apps/studio/src/i18n/locales/<locale>/<namespace>.json`. Code calls
  `t("namespace.key")`, or `<T>` for sentences with elements in them.
- After changing English texts, run `bun run --cwd apps/studio i18n:types`.
- `bun run --cwd apps/studio i18n:report` shows how complete each language is;
  `i18n:scan src` finds hard-coded text.
- Adding a language is described in [`apps/studio/README.md`](apps/studio/README.md#languages).

**Docs**

- English pages are at the root of `apps/docs/src/content/docs/`; each other language
  mirrors them in its own folder (`de/`, `pt-br/`, `zh-cn/`, …). The language list is in
  `apps/docs/src/lib/locales.ts`.
- Translated headings keep the English anchor: `## Testen {#test}`.
- Links stay within their language (`/de/guides/testing/`); code blocks are copied unchanged.
- `apps/docs/src/lib/locales.test.ts` checks all of this for every page. It catches
  structural drift, not changed prose: when you change the text of an English page, update
  its translations too.

## Studio and docs together

The docs describe the released Studio. Write them on `development` together with the code;
they are published with each release.

The Studio links into the docs only through `apps/studio/src/lib/docs-links.ts`, in the
user's language. A test fails when a linked page or section no longer exists in any language.

## Branches, releases and deployment

- **`development`** is where work happens; pull requests target it.
- **`main`** is what is live. Pushing to `main` deploys the Studio
  (https://smartc-studio.signum-network.dev) and the docs
  (https://docs.smartc-studio.signum-network.dev).

Releases are cut from `development` with `bun run release`:

1. Add the release notes to `CHANGELOG.md` under `## <version> — YYYY-MM-DD`.
2. `bun run release <version>` checks the branch, the tag and the changelog, bumps
   `apps/studio/package.json`, `packages/studio-local/package.json` and `bun.lock`, runs
   the tests and builds the Studio, the npx package and the docs, then commits
   `chore(release): <version>` and tags `v<version>`. Nothing is pushed.
3. `bun run release <version> --publish` does the same, then pushes `development`, the tag
   and `main` (fast-forward) in one atomic push: all of them or none. Pushing `main`
   deploys production; the tag starts the workflow that publishes the container image to
   `ghcr.io/ohager/smartc-studio`. The push skips the `pre-push` hook, since the release
   has just run the tests on that commit.
4. Publish the npx package by hand: `cd packages/studio-local && bun publish` (add
   `--tag beta` for a pre-release).

A failing test or a broken build stops the release.

## The AI assistant relay

`packages/studio-mcp` is published to npm as `@smartc-studio/mcp`. Its
[README](packages/studio-mcp/README.md) covers setup and options; the user guide is in the
[docs](https://docs.smartc-studio.signum-network.dev/guides/ai-assistant/).
