---
name:
  en: Turborepo
aliases:
  - turbo
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:turborepo
summary:
  ja: Vercel製のJavaScript/TypeScriptモノレポ向けビルドシステム。タスクの依存関係に沿った並列実行と、ローカル/リモートキャッシュで再ビルドを省く。Rust製。
  en: High-performance build system for JavaScript and TypeScript codebases.
useCases:
  - JavaScript のモノレポでタスクを依存順に並列実行したいとき
  - Vercel のリモートキャッシュで CI のビルドを省きたいとき
  - Nx より設定の少ない構成でモノレポのビルドを速くしたいとき
links:
  website: https://turborepo.dev/
  repo: https://github.com/vercel/turborepo
sources:
  github: vercel/turborepo
  npm: turbo
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - javascript
  - typescript
relations:
  alternatives:
    - nx
  pairs:
    - pnpm
---

### よく使うコマンド

新しいモノレポを作成

```sh
npx create-turbo@latest
```

全パッケージのタスクを実行

```sh
turbo run build
turbo run lint test
```

特定パッケージ（と依存先）だけ実行

```sh
turbo run build --filter=web...
```

Docker 用に必要なパッケージだけ切り出す

```sh
turbo prune web --docker
```

### 設定（turbo.json）

```json
{
  "$schema": "https://turborepo.dev/schema.json",
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "test": { "dependsOn": ["build"] },
    "dev": { "cache": false, "persistent": true }
  }
}
```
