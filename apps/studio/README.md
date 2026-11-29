# Signum Smart Contract Studio

## Development

> This project was created using `bun init` in bun v1.2.9. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.

To install dependencies:

```bash
bun install
```

To start a development server:

```bash
bun dev
```

To run for production:

```bash
bun start
```

## Self-hosting

The production build in `dist/` is static: any web server that answers unknown routes
with `index.html` can serve it. Two ready-made ways:

- **npx**: `packages/studio-local` packs the build with a small Node server
  (`npx @smartc-studio/studio`). Build it with `bun run --cwd packages/studio-local build`
  after building the Studio.
- **Docker**: `docker/` holds a Dockerfile (Bun build, Caddy serving) and a compose file.
  Build from the repository root:

  ```sh
  docker build -f apps/studio/docker/Dockerfile -t smartc-studio .
  docker run --rm -p 127.0.0.1:6880:8080 smartc-studio
  ```

Both use port 6880, so projects stay in the same browser origin whichever you use.

## AI Assistant

Studio can let a coding agent such as Claude Code or Codex work on your projects. See the [AI assistant guide](https://docs.smartc-studio.signum-network.dev/guides/ai-assistant/).

### Developing Studio locally with the relay

A Studio dev server runs on `http://localhost`, and the relay refuses localhost origins by default. Any local web server can serve a page from localhost (another project's dev server, a script from a package you installed), and such a page could then connect in Studio's place and ask for your Allow. When you work on Studio itself, start the relay with `--dev` (or `SMARTC_STUDIO_DEV=1`) to accept `http://localhost` and `http://127.0.0.1` on any port:

```sh
claude mcp add --scope user smartc-studio -- npx -y @smartc-studio/mcp --dev
```

To allow just one local origin without `--dev`, name it: `--allow-origin http://localhost:3000`.

## GitHub sync

Studio can import, pull and push a project against a folder of a GitHub repo. See the [GitHub sync guide](https://docs.smartc-studio.signum-network.dev/guides/github-sync/).

## Languages

Studio speaks English, Deutsch, Português (Brasil), Français, Español, Italiano,
Українська, Русский and 简体中文. The language is chosen in the sidebar footer;
switching reloads the page.

Studio's text lives in `src/i18n/locales/<locale>/<namespace>.json`; English is
the source and the fallback. Code calls `t("namespace.key")`, or `<T>` for
sentences with elements in them. Terms follow `src/i18n/GLOSSARY.md`.

**Changing English UI text:** edit `locales/en/*.json`, then `bun run i18n:types`.

**Changing editor documentation:** its English lives next to the signatures in
`features/*/language-definitions/`; after editing it, run `bun run i18n:docs` to
regenerate `locales/en/editor-docs.json`. Other locales translate that file.

**Adding a language:**

1. Copy `src/i18n/locales/en` to `src/i18n/locales/<id>` and translate the JSON
   files. Keep every key, `{placeholder}`, `<tag>` and `` `code` `` as it is.
2. `bun test src/i18n` — fails on broken placeholders, tags or code spans.
3. `bun run i18n:report` — shows how complete each language is;
   `bun run i18n:report --missing <id>` lists what is left.
4. Add `{ id, nativeLabel, load: () => import("./locales/<id>") }` to
   `LOCALES` in `src/i18n/locales.ts`.

**Finding untranslated text:** `bun run i18n:scan src`.

Compiler, assembler and test-runner messages are not translated.

## ShadCN components

This project uses [ShadCDN](https://ui.shadcn.com/) as component "library." If needed you should use

```bash
bunx --bun shadcn@latest add <component-name>
```

to install base components to the project.
