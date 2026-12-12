---
name:
  en: Rolldown
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:rolldown
summary:
  ja: VoidZero製のRust製JavaScript/TypeScriptバンドラ。Rollup互換のAPIとプラグインを持ちつつesbuild並みに高速。Vite 8の既定バンドラで、ライブラリ向けのtsdownもこれを基盤にする。
  en: Fast JavaScript/TypeScript bundler in Rust with Rollup-compatible API.
useCases:
  - Rollup のプラグインを活かしたままバンドルを高速化したいとき
  - Vite 8 の本番ビルドの挙動を細かく調整したいとき
  - Rust 製の高速なバンドラで JavaScript ライブラリをまとめたいとき
links:
  website: https://rolldown.rs/
  repo: https://github.com/rolldown/rolldown
sources:
  github: rolldown/rolldown
  npm: rolldown
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - javascript
  - typescript
relations:
  pairs:
    - vite
  alternatives:
    - rollup
    - esbuild
---

### よく使うコマンド

1ファイルにバンドル

```sh
npx rolldown src/main.ts --file dist/bundle.js
```

設定ファイルでビルド / 監視

```sh
npx rolldown -c
npx rolldown -c --watch
```

### 設定（rolldown.config.ts）

```ts
import { defineConfig } from 'rolldown';

export default defineConfig({
  input: 'src/main.ts',
  output: { dir: 'dist', format: 'esm' },
});
```
