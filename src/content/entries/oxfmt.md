---
name:
  en: Oxfmt
aliases:
  - oxfmt
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:oxc
summary:
  ja: Oxc（VoidZero）プロジェクトのRust製フォーマッタ。Prettierと互換の出力を目標にし、JS/TS・JSON・YAML・CSS・Markdown・Vueなどに対応しつつ数十倍高速。2026年2月にベータとなり、Prettier・Biomeの設定からの移行コマンドを備える。Vite+にも統合されている。
  en: A Prettier-compatible code formatter written in Rust, part of the Oxc project.
useCases:
  - Prettier 互換の出力のまま整形を大幅に高速化したいとき
  - Prettier や Biome の設定から移行コマンドで乗り換えたいとき
  - Vite+ を使うプロジェクトで整形をまとめて扱いたいとき
links:
  website: https://oxc.rs/docs/guide/usage/formatter
  repo: https://github.com/oxc-project/oxc
sources:
  npm: oxfmt
license: MIT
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
    - prettier
    - biome
    - dprint
  pairs:
    - oxlint
---

### よく使うコマンド

インストール

```sh
npm install --save-dev oxfmt
```

整形

```sh
npx oxfmt
```

整形されていないファイルを検出（CI 向け）

```sh
npx oxfmt --check
```

### 移行

Prettier の設定を oxfmt の設定に変換

```sh
npx oxfmt --migrate prettier
```

Biome から移行

```sh
npx oxfmt --migrate biome
```
