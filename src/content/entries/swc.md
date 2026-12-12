---
name:
  en: SWC
aliases:
  - Speedy Web Compiler
category:
  main: web
  sub: build
tags:
  - oss
  - cli
  - library
icon: si:swc
summary:
  ja: Rust製の高速なJavaScript/TypeScriptコンパイラ。Babelの代替としてトランスパイルや最小化を行い、Next.js・Rspack・Parcel・Denoなどの内部で使われている。
  en: Rust-based platform for the Web - a super-fast TypeScript/JavaScript compiler.
useCases:
  - Babel のトランスパイルを高速な Rust 製ツールに置き換えたいとき
  - Jest などのテストで TypeScript 変換を速くしたいとき
  - JavaScript の最小化をビルドの中で高速に行いたいとき
links:
  website: https://swc.rs/
  repo: https://github.com/swc-project/swc
sources:
  github: swc-project/swc
  npm: '@swc/core'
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
    - babel
    - esbuild
  pairs:
    - nextjs
    - rspack
---

### よく使うコマンド

インストール

```sh
npm i -D @swc/cli @swc/core
```

ディレクトリをトランスパイル

```sh
npx swc ./src -d dist
```

1ファイルを変換して標準出力

```sh
npx swc ./src/index.ts
```

### 設定（.swcrc）

```json
{
  "jsc": {
    "parser": { "syntax": "typescript", "tsx": true },
    "target": "es2022"
  },
  "module": { "type": "es6" },
  "minify": false
}
```
