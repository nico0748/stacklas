---
name:
  en: Biome
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:biome/biome-original.svg
summary:
  ja: Rust製の高速なLinter兼Formatter。ESLintとPrettierの役割を1つのツールでこなす。
  en: Fast formatter and linter for web projects.
useCases:
  - 設定ファイルなしで Prettier と ESLint をまとめて置き換えたいとき
  - 大規模な JS/TS プロジェクトの Lint と整形を高速化したいとき
  - 依存パッケージを減らしてフロントエンドの開発環境を軽くしたいとき
links:
  website: https://biomejs.dev/
  repo: https://github.com/biomejs/biome
sources:
  github: biomejs/biome
  npm: '@biomejs/biome'
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - eslint
    - prettier
---

### よく使うコマンド

設定ファイルを作成

```sh
npx @biomejs/biome init
```

Lint + 整形 + import 整理をまとめて適用

```sh
npx @biomejs/biome check --write .
```

CI 向けチェック

```sh
npx @biomejs/biome ci .
```
