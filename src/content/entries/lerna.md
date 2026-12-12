---
name:
  en: Lerna
category:
  main: web
  sub: build
tags:
  - oss
  - cli
icon: si:lerna
summary:
  ja: JavaScript/TypeScriptの複数パッケージを1リポジトリで管理・公開するための、モノレポツールの元祖（MIT）。パッケージ横断のタスク実行に加え、バージョン番号の一括更新、変更履歴の生成、npmへの公開（lerna version / lerna publish）が得意。2022年にNx（Nrwl）が保守を引き継ぎ、タスク実行とキャッシュは内部でNxを使う。依存のインストールはnpm・pnpm・Yarnのworkspacesに任せる。
  en: A fast, modern build system for managing and publishing multiple JavaScript/TypeScript packages from the same repository.
useCases:
  - モノレポ内の複数 npm パッケージのバージョンを一括で上げて公開したいとき
  - パッケージごとの変更履歴を自動生成したいとき
  - 既存の Lerna 構成のモノレポを Nx のキャッシュ付きで運用したいとき
links:
  website: https://lerna.js.org/
  repo: https://github.com/lerna/lerna
  docs: https://lerna.js.org/docs/introduction
sources:
  github: lerna/lerna
  npm: lerna
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - nx
    - nodejs
  alternatives:
    - changesets
    - turborepo
---

### はじめる

既存のリポジトリに Lerna を追加

```sh
npx lerna init
```

### タスク実行

全パッケージの build スクリプトを依存順に実行 / main から変更のあったパッケージだけ実行

```sh
npx lerna run build
npx lerna run test --since=origin/main
```

### バージョニングと公開

変更のあったパッケージのバージョンを上げてタグ付け / npm に公開

```sh
npx lerna version
npx lerna publish from-git
```

パッケージ一覧 / 前回リリースからの変更

```sh
npx lerna list
npx lerna changed
```
