---
name:
  en: Nx
aliases:
  - nrwl
  - Nx Cloud
category:
  main: web
  sub: build
tags:
  - oss
  - cli
  - freemium
icon: si:nx
summary:
  ja: Nx社（旧Nrwl）製のモノレポ向けビルドシステム。プロジェクトグラフから影響範囲（affected）だけを実行し、キャッシュとプラグインで多言語に対応する。リモートキャッシュ・分散実行のNx Cloudは有料プランあり。
  en: Smart monorepo build system with caching and affected-based task execution.
useCases:
  - 大規模モノレポで変更の影響範囲だけをビルド・テストしたいとき
  - チームで CI のビルド結果をリモートキャッシュで共有したいとき
  - 複数言語のプロジェクトをプロジェクトグラフでまとめて管理したいとき
links:
  website: https://nx.dev/
  repo: https://github.com/nrwl/nx
sources:
  github: nrwl/nx
  npm: nx
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - rust
  - javascript
relations:
  depends:
    - nodejs
---

### はじめる

新しいワークスペースを作成 / 既存リポジトリに追加

```sh
npx create-nx-workspace@latest
npx nx@latest init
```

### タスク実行

1プロジェクトのターゲットを実行

```sh
npx nx build myapp
```

全プロジェクト / 変更の影響を受けたものだけ実行

```sh
npx nx run-many -t build test
npx nx affected -t test
```

依存グラフをブラウザで表示

```sh
npx nx graph
```
