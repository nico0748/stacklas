---
name:
  en: tsdown
category:
  main: web
  sub: build
tags:
  - oss
  - cli
summary:
  ja: VoidZero（Rolldownチーム）製の、Rolldownベースのライブラリ向けバンドラ。tsupとほぼ互換の設定でESM/CJSの同時出力と型定義（.d.ts）生成ができ、tsupの後継として公式に移行が推奨されている。Vite+のvp packの中身でもある。
  en: The elegant bundler for libraries powered by Rolldown.
useCases:
  - TypeScript ライブラリを ESM/CJS と型定義付きで出力したいとき
  - tsup の設定を活かしたまま後継ツールへ移行したいとき
  - Rolldown ベースで npm パッケージのビルドを速くしたいとき
links:
  website: https://tsdown.dev/
  repo: https://github.com/rolldown/tsdown
sources:
  github: rolldown/tsdown
  npm: tsdown
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - rolldown
  alternatives:
    - tsup
---

### よく使うコマンド

インストール

```sh
npm install -D tsdown
```

ビルド（設定ファイルが無ければ src/index.ts をエントリにする）

```sh
npx tsdown
```

監視モード

```sh
npx tsdown --watch
```

tsup の設定と package.json を自動変換して移行

```sh
npx tsdown-migrate
```

### 設定（tsdown.config.ts）

```ts
import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['./src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
});
```
