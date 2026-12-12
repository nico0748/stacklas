---
name:
  en: Bun
category:
  main: languages
  sub: runtime
tags:
  - oss
  - cli
icon: devicon:bun/bun-original.svg
summary:
  ja: Zigで書かれた高速なJavaScript/TypeScriptランタイム。パッケージマネージャ・バンドラ・テストランナーを1つに統合している。
  en: Fast all-in-one JavaScript runtime and toolkit.
useCases:
  - TypeScriptを設定なしでそのまま実行したいとき
  - パッケージ管理・バンドル・テストを1つのツールで済ませたいとき
  - Node.jsより速いパッケージのインストールやテストを使いたいとき
links:
  website: https://bun.sh/
  repo: https://github.com/oven-sh/bun
  docs: https://bun.sh/docs
sources:
  github: oven-sh/bun
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - nodejs
    - deno
---

### よく使うコマンド

プロジェクトを初期化

```sh
bun init
```

依存をインストール

```sh
bun install
```

TypeScriptを直接実行

```sh
bun run index.ts
```

テスト

```sh
bun test
```

パッケージを一時実行（npx相当）

```sh
bunx cowsay hello
```
