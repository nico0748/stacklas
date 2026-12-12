---
name:
  en: TypeScript
aliases:
  - TS
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:typescript/typescript-original.svg
summary:
  ja: JavaScriptに静的型を加えた言語。型チェック後にJavaScriptへ変換して実行する。フロントエンドからサーバーまで標準的に使われる。
  en: Typed superset of JavaScript.
useCases:
  - 大規模なフロントエンド開発で型による安全性を確保したいとき
  - JavaScriptのプロジェクトで補完やリファクタリングを効かせたいとき
  - フロントエンドとサーバーで型定義を共有したいとき
links:
  website: https://www.typescriptlang.org/
  repo: https://github.com/microsoft/TypeScript
  docs: https://www.typescriptlang.org/docs/
sources:
  github: microsoft/TypeScript
  npm: typescript
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
relations:
  depends:
    - nodejs
  pairs:
    - vite
---

### よく使うコマンド

tsconfig.json を生成

```sh
npx tsc --init
```

型チェックのみ（出力なし）

```sh
npx tsc --noEmit
```

ウォッチモードでコンパイル

```sh
npx tsc --watch
```
