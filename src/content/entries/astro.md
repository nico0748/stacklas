---
name:
  en: Astro
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
icon: devicon:astro/astro-original.svg
summary:
  ja: コンテンツ中心のサイト向けWebフレームワーク。デフォルトでJavaScriptを送らず、必要な部分だけをインタラクティブにする（アイランド）。このサイトもAstro製。
  en: Content-focused web framework with islands architecture.
useCases:
  - ブログやドキュメントなどコンテンツ中心のサイトを作りたいとき
  - JavaScript を最小限にして表示を速くしたいとき
  - React や Vue の部品を一部だけ動的に使いたいとき
links:
  website: https://astro.build/
  repo: https://github.com/withastro/astro
  docs: https://docs.astro.build/
sources:
  github: withastro/astro
  npm: astro
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  depends:
    - vite
  alternatives:
    - nextjs
  pairs:
    - tailwindcss
---

### よく使うコマンド

新規プロジェクトを作成

```sh
npm create astro@latest
```

開発サーバー

```sh
npx astro dev
```

静的ビルド

```sh
npx astro build
```

型・診断チェック

```sh
npx astro check
```

インテグレーションを追加

```sh
npx astro add react
```
