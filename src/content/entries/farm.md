---
name:
  en: Farm
aliases:
  - farmfe
  - '@farmfe/core'
category:
  main: web
  sub: build
tags:
  - oss
  - cli
summary:
  ja: Rust製のWebビルドツール。Viteと互換性のあるプラグインとHMRを持ち、部分バンドリングと永続キャッシュで大規模プロジェクトの起動・ビルドを高速化する。2026年11月に2.0が公開された。
  en: Extremely fast Vite-compatible web build tool written in Rust.
useCases:
  - 大規模なフロントエンドの起動やビルドを Rust 製ツールで速くしたいとき
  - Vite のプラグイン資産を使いながら別のビルドツールを試したいとき
  - 永続キャッシュで再ビルドの時間を短くしたいとき
links:
  website: https://farmfe.org/
  repo: https://github.com/farm-fe/farm
sources:
  github: farm-fe/farm
  npm: "@farmfe/core"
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
    - vite
    - rsbuild
---

### よく使うコマンド

プロジェクトを作成

```sh
npm create farm@latest
```

開発サーバー

```sh
npx farm start
```

本番ビルドとプレビュー

```sh
npx farm build
npx farm preview
```

### 設定（farm.config.ts）

```ts
import { defineConfig } from '@farmfe/core';

export default defineConfig({
  plugins: ['@farmfe/plugin-react'],
});
```
