---
name:
  en: Rspack
category:
  main: web
  sub: build
tags:
  - oss
  - cli
summary:
  ja: ByteDance製のRust製バンドラ。webpackとほぼ互換のAPI・ローダー・プラグインを持ち、既存webpackプロジェクトを少ない変更で高速化できる。上位ツールにRsbuild・Rspressがある。
  en: Fast Rust-based web bundler with a webpack-compatible API.
useCases:
  - 既存の webpack 設定をほぼそのまま使ってビルドを高速化したいとき
  - webpack のローダーやプラグイン資産を活かしたいとき
  - 大規模なフロントエンドのビルド時間を短くしたいとき
links:
  website: https://rspack.rs/
  repo: https://github.com/web-infra-dev/rspack
sources:
  github: web-infra-dev/rspack
  npm: '@rspack/core'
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
    - webpack
    - vite
  depends:
    - nodejs
---

### よく使うコマンド

テンプレートから作成

```sh
npm create rspack@latest
```

開発サーバー / 本番ビルド

```sh
npx rspack dev
npx rspack build
```

### 設定（rspack.config.mjs）

```js
import { defineConfig } from '@rspack/cli';

export default defineConfig({
  entry: { main: './src/index.ts' },
  module: {
    rules: [{ test: /\.ts$/, loader: 'builtin:swc-loader', type: 'javascript/auto' }],
  },
});
```
