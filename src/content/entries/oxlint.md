---
name:
  en: Oxlint
aliases:
  - oxc
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:oxc
summary:
  ja: Oxc（VoidZero）プロジェクトのRust製JavaScript/TypeScript Linter。ESLintの主要ルールを実装し50〜100倍高速。ESLintと併用もでき、同プロジェクトにフォーマッタoxfmtもある。
  en: High-performance linter for JavaScript and TypeScript, part of the Oxc project.
useCases:
  - 大規模な JS/TS コードの Lint 時間を短くしたいとき
  - ESLint と併用して高速なルールだけ先に検査したいとき
  - 設定なしで ESLint の主要ルールをすぐ使いたいとき
links:
  website: https://oxc.rs/docs/guide/usage/linter
  repo: https://github.com/oxc-project/oxc
sources:
  github: oxc-project/oxc
  npm: oxlint
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - javascript
  - typescript
relations:
  alternatives:
    - eslint
    - biome
---

### よく使うコマンド

インストールせずに実行

```sh
npx oxlint@latest
```

自動修正

```sh
npx oxlint --fix
```

設定ファイル（.oxlintrc.json）を作成

```sh
npx oxlint --init
```

### ESLint と併用

Oxlint と重複するルールを ESLint 側で無効化

```sh
npm i -D eslint-plugin-oxlint
```
