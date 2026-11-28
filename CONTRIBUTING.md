# Contributing to SmartC Studio

Thanks for helping. Bug reports, ideas, translations, documentation and code are all welcome.

## Report a bug or suggest an idea

[Open an issue](https://github.com/ohager/signum-smartc-scd/issues). For a bug, include:

- what you did, what you expected and what happened instead;
- your browser and the Studio version (hover the **Alpha** badge next to the Studio's name);
- if you can, the contract or project that shows the problem (a ZIP from **Download (zip)**).

Never post a passphrase, a GitHub token or anything else secret in an issue.

## Improve a translation

The Studio and the documentation are available in nine languages. If a text reads wrong in
your language, open an issue or a pull request.

- Studio texts: `apps/studio/src/i18n/locales/<language>/*.json`
- Documentation: `apps/docs/src/content/docs/<language>/`
- Shared terms: [`apps/studio/src/i18n/GLOSSARY.md`](apps/studio/src/i18n/GLOSSARY.md).
  When a term reads wrong, change it there first, then everywhere it is used.

[DEVELOPMENT.md](DEVELOPMENT.md#translations) explains the rules the tests check.

## Improve the documentation

The documentation is plain Markdown under `apps/docs/src/content/docs/`. English is the
source; the other languages mirror it page by page. A small fix can be made right in GitHub's
editor. For larger changes, run the docs locally (see [DEVELOPMENT.md](DEVELOPMENT.md#run-locally)).

## Contribute code

1. For anything bigger than a small fix, open an issue first, so we can agree on the approach
   before you spend time on it.
2. Fork the repository and branch off **`development`** (not `main`: `main` is what is live).
3. Set up the project as described in [DEVELOPMENT.md](DEVELOPMENT.md).
4. Make your change, with tests. Run `bun test` before you push; a Git hook runs it too.
5. Open a pull request against `development` and describe what changed and why.

### Conventions

- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org):
  `feat(studio): …`, `fix(docs): …`, `docs: …`, `chore: …`.
- **Formatting** is done by Prettier when you commit.
- **UI text** goes through the translation system, never hard-coded. A new text needs an
  entry in every language (see [DEVELOPMENT.md](DEVELOPMENT.md#translations)).
- **User-visible changes** update the documentation in the same pull request, and get a line
  in [CHANGELOG.md](CHANGELOG.md).

## License

By contributing, you agree that your contribution is licensed under the
[Apache License 2.0](LICENSE), like the rest of the project.
