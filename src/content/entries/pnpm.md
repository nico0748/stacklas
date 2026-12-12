---
name:
  en: pnpm
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:pnpm/pnpm-original.svg
summary:
  ja: ディスク効率のよいNode.jsパッケージマネージャ。コンテンツアドレス方式のストアで依存を共有し、厳格な依存解決でゴースト依存を防ぐ。モノレポ対応。
  en: Fast, disk space efficient package manager.
useCases:
  - 多数のNode.jsプロジェクトでディスク容量を節約したいとき
  - package.jsonに書いていない依存の誤使用を防ぎたいとき
  - ワークスペース機能でJavaScriptのモノレポを管理したいとき
links:
  website: https://pnpm.io/
  repo: https://github.com/pnpm/pnpm
sources:
  github: pnpm/pnpm
  npm: pnpm
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - bun
---

### よく使うコマンド

Corepack で有効化

```sh
corepack enable pnpm
```

インストール / 追加

```sh
pnpm install
pnpm add -D vitest
```

ワークスペースの特定パッケージで実行

```sh
pnpm --filter web dev
```

パッケージを一時実行（npx相当）

```sh
pnpm dlx create-vite
```
