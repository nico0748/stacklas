---
name:
  en: Rush
aliases:
  - Rush.js
  - rushstack
  - '@microsoft/rush'
category:
  main: web
  sub: build
tags:
  - oss
  - cli
summary:
  ja: Microsoftが開発する大規模向けのJavaScript/TypeScriptモノレポ管理ツール（MIT、Rush Stackの一部）。pnpmを使った厳密な依存インストール、依存順の並列・増分ビルドとビルドキャッシュ、変更ファイル（rush change）によるバージョン管理と公開、ポリシーによる依存の統制を備え、数百パッケージ規模の社内リポジトリでの一貫性を重視する。
  en: A scalable monorepo manager for the web.
useCases:
  - 数百パッケージ規模の社内モノレポを厳密に管理したいとき
  - pnpm を使って依存の幽霊参照を防ぎたいとき
  - 変更ファイルでパッケージのバージョン管理と公開を統制したいとき
links:
  website: https://rushjs.io/
  repo: https://github.com/microsoft/rushstack
  docs: https://rushjs.io/pages/intro/welcome/
sources:
  github: microsoft/rushstack
  npm: '@microsoft/rush'
  versionFrom: npm
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - nodejs
  pairs:
    - pnpm
  alternatives:
    - nx
    - lerna
---

### はじめる

インストールしてリポジトリを初期化（rush.json を作成）

```sh
npm install -g @microsoft/rush
rush init
```

### 依存とビルド

依存をインストール / 依存を追加 / 変更のあったプロジェクトを増分ビルド / 全再ビルド

```sh
rush install
rush add -p lodash
rush build
rush rebuild
```

### バージョンと公開

変更ファイルを作成 / 変更ファイルを元にバージョンを上げて公開

```sh
rush change
rush publish --apply --publish
```
