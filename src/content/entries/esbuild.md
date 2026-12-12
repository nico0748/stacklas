---
name:
  en: esbuild
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:esbuild
summary:
  ja: Goで書かれた非常に高速なJavaScript/TypeScriptバンドラ。多くのツールの内部でも使われている。
  en: Extremely fast JavaScript bundler.
useCases:
  - TypeScript を設定なしで一瞬でバンドルしたいとき
  - CLI ツールや Lambda 関数を 1 ファイルにまとめたいとき
  - 既存のビルドが遅くて開発サイクルを速くしたいとき
links:
  website: https://esbuild.github.io/
  repo: https://github.com/evanw/esbuild
sources:
  github: evanw/esbuild
  npm: esbuild
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - vite
---

### よく使うコマンド

バンドルして最小化

```sh
npx esbuild src/index.ts --bundle --minify --outfile=dist/out.js
```

Node向けにバンドル

```sh
npx esbuild app.ts --bundle --platform=node --outfile=dist/app.js
```
