---
name:
  en: Rollup
aliases:
  - rollup.js
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: devicon:rollup/rollup-original.svg
summary:
  ja: ES Modulesを前提にしたJavaScriptバンドラ。Tree shakingの先駆けで、ライブラリのビルドに定番。Vite 7まではプロダクションビルドに使われていた（Vite 8以降はRolldown）。
  en: Next-generation ES module bundler.
useCases:
  - Tree shaking の効いた npm ライブラリをバンドルしたいとき
  - ESM と CJS など複数形式のライブラリを出力したいとき
  - Vite 7 以前のプロダクションビルドをプラグインで調整したいとき
links:
  website: https://rollupjs.org/
  repo: https://github.com/rollup/rollup
sources:
  github: rollup/rollup
  npm: rollup
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - nodejs
  alternatives:
    - esbuild
---

### よく使うコマンド

ESM 形式で1ファイルにバンドル

```sh
npx rollup src/main.js --file dist/bundle.js --format es
```

設定ファイルでビルド / 監視

```sh
npx rollup -c
npx rollup -c --watch
```

### 設定（rollup.config.mjs）

```js
import { nodeResolve } from '@rollup/plugin-node-resolve';

export default {
  input: 'src/main.js',
  output: [
    { file: 'dist/index.mjs', format: 'es' },
    { file: 'dist/index.cjs', format: 'cjs' },
  ],
  plugins: [nodeResolve()],
};
```
