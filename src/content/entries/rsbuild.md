---
name:
  en: Rsbuild
category:
  main: web
  sub: build
tags:
  - oss
  - cli
summary:
  ja: ByteDance製の、Rspackを基盤としたWebアプリ向けビルドツール。webpack・Create React Appに近い機能を少ない設定で提供し、React・Vue・Svelteなどをプラグインで扱う。2026年4月の2.0でESM専用になった。ライブラリ向けの姉妹ツールとしてRslibがある。
  en: The Rspack-based build tool. It's fast, out-of-the-box and extensible.
useCases:
  - Create React App から少ない設定で移行したいとき
  - Rspack の速さを最小限の設定で使いたいとき
  - webpack 相当の機能を保ったまま React や Vue のビルドを速くしたいとき
links:
  website: https://rsbuild.rs/
  repo: https://github.com/web-infra-dev/rsbuild
sources:
  github: web-infra-dev/rsbuild
  npm: "@rsbuild/core"
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - rspack
  alternatives:
    - vite
    - webpack
---

### よく使うコマンド

プロジェクトを作成

```sh
npm create rsbuild@latest
```

開発サーバー

```sh
npx rsbuild dev
```

本番ビルドとプレビュー

```sh
npx rsbuild build
npx rsbuild preview
```

### 設定（rsbuild.config.ts）

```ts
import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
});
```
