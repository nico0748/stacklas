---
name:
  en: Babel
aliases:
  - babeljs
  - '@babel/core'
  - '@babel/cli'
category:
  main: web
  sub: build
tags:
  - oss
  - cli
  - library
icon: devicon:babel/babel-original.svg
summary:
  ja: JavaScriptの定番トランスパイラ。新しい構文を古い環境向けに変換し、プラグインでJSXや実験的構文にも対応する。2026年6月のBabel 8でESM専用になった。速度重視の新規案件ではSWCやesbuildが使われることが多い。
  en: The compiler for next generation JavaScript.
useCases:
  - 新しい JavaScript 構文を古いブラウザ向けに変換したいとき
  - プラグインで実験的な構文や独自のコード変換を入れたいとき
  - 既存プロジェクトの Babel 設定を保守・移行したいとき
links:
  website: https://babeljs.io/
  repo: https://github.com/babel/babel
sources:
  github: babel/babel
  npm: '@babel/core'
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  pairs:
    - webpack
  depends:
    - nodejs
---

### よく使うコマンド

インストール

```sh
npm i -D @babel/core @babel/cli @babel/preset-env
```

ディレクトリを変換

```sh
npx babel src --out-dir lib
```

### 設定（babel.config.json）

```json
{
  "presets": [
    ["@babel/preset-env", { "targets": "defaults" }],
    "@babel/preset-typescript"
  ]
}
```
