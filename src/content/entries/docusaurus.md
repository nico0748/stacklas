---
name:
  en: Docusaurus
aliases:
  - docusaurus
  - create-docusaurus
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
  - cli
icon: si:docusaurus
summary:
  ja: Meta製のドキュメントサイト向け静的サイトジェネレーター。MarkdownとMDX（React）で書け、バージョン管理・多言語化・全文検索（Algolia）・ブログを標準で備える。OSSプロジェクトの公式ドキュメントで広く使われている。
  en: Easy to maintain open source documentation websites.
useCases:
  - OSS プロジェクトの公式ドキュメントサイトを作りたいとき
  - バージョンごとのドキュメントを管理したいとき
  - MDX で React コンポーネントを埋め込んだ文書を書きたいとき
links:
  website: https://docusaurus.io/
  repo: https://github.com/facebook/docusaurus
  docs: https://docusaurus.io/docs
sources:
  github: facebook/docusaurus
  npm: '@docusaurus/core'
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - react
  pairs:
    - github-actions
---

### サイト作成

classic テンプレートで作成して起動

```sh
npx create-docusaurus@latest my-website classic
cd my-website
npm start
```

本番ビルドとローカル確認

```sh
npm run build
npm run serve
```

### バージョン・多言語

現在の docs をバージョン 1.0 として固定

```sh
npm run docusaurus docs:version 1.0
```

日本語の翻訳ファイルを生成 / 日本語で起動

```sh
npm run write-translations -- --locale ja
npm start -- --locale ja
```
