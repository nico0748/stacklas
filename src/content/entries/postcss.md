---
name:
  en: PostCSS
aliases:
  - postcss
  - postcss-cli
  - Autoprefixer
category:
  main: web
  sub: css
tags:
  - oss
  - cli
icon: devicon:postcss/postcss-original.svg
summary:
  ja: CSSをASTとして読み込み、プラグインで変換するためのツール。ベンダープレフィックス付与（Autoprefixer）、新しいCSS構文の変換（postcss-preset-env）、圧縮（cssnano）などをプラグインの組み合わせで行う。Vite・Next.jsなど多くのビルドツールに組み込まれている。
  en: Transforming styles with JS plugins.
useCases:
  - Autoprefixer でベンダープレフィックスを自動で付けたいとき
  - 新しい CSS 構文を古いブラウザ向けに変換したいとき
  - プラグインを組み合わせて独自の CSS 変換を行いたいとき
links:
  website: https://postcss.org/
  repo: https://github.com/postcss/postcss
  docs: https://postcss.org/docs/
sources:
  github: postcss/postcss
  npm: postcss
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  pairs:
    - vite
    - tailwindcss
---

### インストール

```sh
npm install -D postcss postcss-cli postcss-preset-env
```

`postcss.config.js`（Vite などはこのファイルを自動で読む）。postcss-preset-env は Autoprefixer を内蔵している

```js
export default {
  plugins: {
    'postcss-preset-env': {},
  },
};
```

### CLI で変換

```sh
npx postcss src/app.css -o dist/app.css
npx postcss src/app.css -o dist/app.css --watch
```
