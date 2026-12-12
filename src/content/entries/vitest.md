---
name:
  en: Vitest
category:
  main: devtools
  sub: testing
tags:
  - oss
  - cli
  - framework
icon: devicon:vitest/vitest-original.svg
summary:
  ja: Viteベースの高速なJavaScript/TypeScriptテストフレームワーク。Jest互換のAPIで、Viteの設定をそのまま使える。
  en: Vite-native testing framework.
useCases:
  - ViteプロジェクトにJestのようなテスト環境をすぐ入れたいとき
  - TypeScriptのテストを少ない設定で高速に実行したいとき
  - Jestからの移行でテストコードの書き換えを最小限にしたいとき
links:
  website: https://vitest.dev/
  repo: https://github.com/vitest-dev/vitest
sources:
  github: vitest-dev/vitest
  npm: vitest
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  depends:
    - vite
---

### よく使うコマンド

ウォッチモード

```sh
npx vitest
```

1回だけ実行（CI）

```sh
npx vitest run
```

カバレッジ

```sh
npx vitest run --coverage
```
