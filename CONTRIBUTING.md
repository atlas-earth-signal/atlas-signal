# Contributing

[English](CONTRIBUTING.md) | [日本語](CONTRIBUTING.ja.md)

- TypeScript code follows the Google TypeScript Style Guide; please make
  sure `npm run check` passes.
- Comment headings use the one-line format with an emoji
  (e.g. `// 📌 Heading`), and comment bodies are written in Japanese.
- Centralize published-content changes in `src/data/site-data.ts`; when
  changing counts (34 kinds / 5 surfaces), update the tests and README
  as well.
- Do not publish URLs or figures whose existence cannot be verified.
  Write only what can be sourced.

## Versioning

- Versions follow Semantic Versioning. The canonical version lives in
  `package.json`; keep the README and tests in step when it changes.
- Record changes under `## [Unreleased]` in `CHANGELOG.md` (Keep a
  Changelog format) and rename that section to `## [X.Y.Z] - YYYY-MM-DD`
  at release time.
- Tags are GPG-signed `vX.Y.Z` only. Release notes follow the Misskey
  style: area headings with one-line `Enhance:` / `Fix:` items.
