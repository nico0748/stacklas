---
name:
  en: tsup
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:esbuild
summary:
  ja: esbuildベースでTypeScriptライブラリを設定なしにバンドルするツール。ESM/CJSの同時出力と型定義生成ができる。現在は積極的にメンテされておらず、公式READMEは後継のtsdown（Rolldownベース）への移行を推奨している。
  en: Bundle your TypeScript library with no config, powered by esbuild.
useCases:
  - 既存の tsup 設定のライブラリのビルドを保守したいとき
  - TypeScript ライブラリを設定なしで ESM/CJS 出力したいとき
links:
  website: https://tsup.egoist.dev/
  repo: https://github.com/egoist/tsup
sources:
  github: egoist/tsup
  npm: tsup
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - esbuild
  alternatives:
    - rolldown
---

### よく使うコマンド

ESM と CJS を出力し、型定義も生成

```sh
npx tsup src/index.ts --format esm,cjs --dts
```

監視モード

```sh
npx tsup src/index.ts --watch
```

### 設定（tsup.config.ts）

```ts
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
});
```

### 後継の tsdown へ移行

設定と package.json を自動変換

```sh
npx tsdown-migrate
```
