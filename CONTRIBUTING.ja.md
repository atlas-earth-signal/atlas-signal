# コントリビューション

[English](CONTRIBUTING.md) | [日本語](CONTRIBUTING.ja.md)

- TypeScript コードは Google TypeScript Style Guide に準拠し、`npm run check` を通してください。
- コメントの見出しは絵文字を付けた1行形式（`// 📌 ○○` など）でそろえ、本文は日本語で書きます。
- 掲載内容の変更は `src/data/site-data.ts` に集約し、件数（種別34件・提供面5件）を
  変える場合はテストと README も合わせて更新してください。
- 実在を確認できない URL・数値を掲載しないでください。出典が確認できるものだけを書きます。

## バージョン管理

- バージョン番号はセマンティック バージョニングに従います。正本は
  `package.json` で、変更時はREADMEとテストもそろえます。
- 変更は `CHANGELOG.md` の `## [Unreleased]`（Keep a Changelog形式）に
  記録し、リリース時に `## [X.Y.Z] - YYYY-MM-DD` へ改名します。
- タグはGPG署名付き `vX.Y.Z` のみです。リリース文はMisskey形式
  （領域見出し＋1行の `Enhance:` / `Fix:` 項目）で書きます。
