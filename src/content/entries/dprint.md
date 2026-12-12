---
name:
  en: dprint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:rust/rust-original.svg
summary:
  ja: Rust製のプラグイン型コードフォーマッタ。TypeScript/JavaScript・JSON・Markdown・TOML・Dockerfileなどを、Wasmプラグインとして追加した言語ごとに高速に整形する。Deno（deno fmt）やTypeScript本体のリポジトリで使われている。
  en: Pluggable and configurable code formatting platform written in Rust.
useCases:
  - Markdown・JSON・TOML なども含めて高速に整形したいとき
  - Wasm プラグインで必要な言語だけのフォーマッタを組みたいとき
  - Prettier より速いフォーマッタをモノレポで使いたいとき
links:
  website: https://dprint.dev/
  repo: https://github.com/dprint/dprint
  docs: https://dprint.dev/overview/
sources:
  github: dprint/dprint
  npm: dprint
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - typescript
  - javascript
relations:
  alternatives:
    - prettier
    - biome
---

### よく使うコマンド

インストール（npm の場合）

```sh
npm install --save-dev dprint
```

設定ファイル dprint.json を対話的に作成（使うプラグインを選ぶ）

```sh
npx dprint init
```

整形

```sh
npx dprint fmt
```

整形されていないファイルを検出（CI 向け）

```sh
npx dprint check
```

### プラグインの追加

```sh
npx dprint add typescript json markdown
```
