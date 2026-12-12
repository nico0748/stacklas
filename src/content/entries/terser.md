---
name:
  en: Terser
aliases:
  - terser
category:
  main: web
  sub: build
tags:
  - oss
  - cli
  - library
summary:
  ja: 定番のJavaScriptミニファイア（圧縮・難読化ツール）。uglify-esのフォークとしてES2015以降の構文に対応し、webpackの既定の圧縮処理（terser-webpack-plugin）など多くのツールの内部で使われている。BSD-2-Clauseライセンス。
  en: JavaScript parser, mangler and compressor toolkit for ES6+.
useCases:
  - 本番用の JavaScript を圧縮してファイルサイズを減らしたいとき
  - webpack の圧縮オプションを細かく調整したいとき
  - 変数名を短縮してコードを読みにくくしたいとき
links:
  website: https://terser.org/
  repo: https://github.com/terser/terser
sources:
  github: terser/terser
  npm: terser
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  alternatives:
    - esbuild
    - swc
  pairs:
    - webpack
---

### CLI

圧縮と変数名の短縮を行って出力

```sh
npx terser input.js --compress --mangle --output output.min.js
```

ソースマップ付きで出力

```sh
npx terser input.js -c -m --source-map --output output.min.js
```

### API

```js
import { minify } from 'terser';

const result = await minify(code, {
  compress: true,
  mangle: true,
});
console.log(result.code);
```
