---
name:
  en: Parcel
aliases:
  - parceljs
  - parcel-bundler
category:
  main: web
  sub: build
tags:
  - oss
  - cli
summary:
  ja: 設定不要を掲げるWebアプリ向けバンドラ。HTMLをエントリにするだけでJS/TS・CSS・画像などを自動で処理する。コア部分はRust（SWC・Lightning CSS）で高速化されている。
  en: The zero configuration build tool for the web.
useCases:
  - 設定ファイルを書かずに小さな Web アプリをバンドルしたいとき
  - HTML をエントリにして画像や CSS ごとまとめて処理したいとき
  - プロトタイプや学習用のフロントエンドをすぐ動かしたいとき
links:
  website: https://parceljs.org/
  repo: https://github.com/parcel-bundler/parcel
sources:
  github: parcel-bundler/parcel
  npm: parcel
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - rust
  - typescript
relations:
  alternatives:
    - vite
    - webpack
  depends:
    - nodejs
---

### よく使うコマンド

インストール

```sh
npm i -D parcel
```

開発サーバー（HMR 付き）

```sh
npx parcel src/index.html
```

本番ビルド

```sh
npx parcel build src/index.html
```

### ライブラリとしてビルド（package.json）

```json
{
  "source": "src/index.ts",
  "main": "dist/main.js",
  "module": "dist/module.js",
  "types": "dist/types.d.ts"
}
```
