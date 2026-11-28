# signum-smartc-scd

A full fledge web based IDE for Signum SmartC Development

> [!WARNING]
> **Alpha / experimental.** The Studio is under active development. Expect rough edges,
> missing features and breaking changes — including to the locally stored project data.
> Export your projects (zip) regularly and use testnet when deploying.

## Documentation

The user documentation lives in `apps/docs` (Astro + Starlight) and is published at
https://docs.smartc-studio.signum-network.dev.

- `bun run --cwd apps/docs dev` serves it locally; pages are Markdown under
  `apps/docs/src/content/docs/`.
- It describes the released Studio: write docs on `development` together with the code;
  they deploy from `main` with each release. The release script builds the docs too, so a
  broken docs build (including a broken internal link) blocks the release.
- The Studio links into the docs through `apps/studio/src/lib/docs-links.ts`; a test there
  fails when a linked page or section no longer exists.

## Releasing

Releases are cut from `development` with `bun run release`:

1. Add the release notes to `CHANGELOG.md` under `## <version> — YYYY-MM-DD`.
2. `bun run release <version>` checks the branch, the tag and the changelog, bumps
   `apps/studio/package.json` and `bun.lock`, runs the tests and builds the Studio and the docs, then
   commits `chore(release): <version>` and tags `v<version>`. Nothing is pushed.
3. `bun run release <version> --publish` does the same and then pushes
   `development` and the tag, and fast-forwards `main` — which deploys production.
