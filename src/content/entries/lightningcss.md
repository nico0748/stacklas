---
name:
  en: Lightning CSS
aliases:
  - lightningcss
category:
  main: web
  sub: build
tags:
  - oss
  - cli
  - library
summary:
  ja: Parcelチーム製のRust製CSSパーサー兼変換・バンドル・ミニファイツール。対象ブラウザに合わせたベンダープレフィックス付与や新しい構文の変換、CSS Modulesに対応し、Vite（cssMinify・transformer）やParcelの内部で使われる。MPL-2.0ライセンス。
  en: An extremely fast CSS parser, transformer, bundler, and minifier.
useCases:
  - 対象ブラウザに合わせてベンダープレフィックスを自動で付けたいとき
  - Vite で CSS の圧縮や変換を高速化したいとき
  - 新しい CSS 構文を古いブラウザ向けに変換したいとき
links:
  website: https://lightningcss.dev/
  repo: https://github.com/parcel-bundler/lightningcss
sources:
  github: parcel-bundler/lightningcss
  npm: lightningcss
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  pairs:
    - vite
    - parcel
---

### CLI

CLI をインストール

```sh
npm install --save-dev lightningcss-cli
```

対象ブラウザに合わせて変換し、@import をまとめて圧縮

```sh
npx lightningcss --minify --bundle --targets '>= 0.25%' input.css -o output.css
```

### Vite で使う（vite.config.ts）

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  css: {
    transformer: 'lightningcss',
  },
  build: {
    cssMinify: 'lightningcss',
  },
});
```
