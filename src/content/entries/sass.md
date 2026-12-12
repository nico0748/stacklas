---
name:
  en: Sass
aliases:
  - scss
  - dart-sass
  - sass-embedded
category:
  main: web
  sub: css
tags:
  - oss
  - cli
icon: devicon:sass/sass-original.svg
summary:
  ja: 変数・ネスト・ミックスイン・関数・モジュール（@use）を持つCSSプリプロセッサ。SCSS記法が主流で、現在の公式実装はDart Sass（LibSassは非推奨）。@importは非推奨になり@use/@forwardへの移行が進んでいる。ViteやNext.jsはsassを入れるだけで.scssを扱える。
  en: Syntactically Awesome Style Sheets — CSS with superpowers.
useCases:
  - 変数やミックスインで大きなスタイルシートを整理したいとき
  - 既存の SCSS を @import から @use へ移行したいとき
  - Vite や Next.js で .scss ファイルを書きたいとき
links:
  website: https://sass-lang.com/
  repo: https://github.com/sass/dart-sass
  docs: https://sass-lang.com/documentation/
sources:
  github: sass/dart-sass
  npm: sass
platforms:
  - linux
  - macos
  - windows
languages:
  - dart
  - javascript
relations:
  pairs:
    - vite
---

### インストール・コンパイル

```sh
npm install -D sass
npx sass src/styles.scss dist/styles.css
npx sass --watch src/styles.scss:dist/styles.css
```

### SCSS の基本

```scss
@use 'sass:color';

$primary: #3b82f6;

@mixin card($pad: 1rem) {
  padding: $pad;
  border-radius: 8px;
}

.card {
  @include card(1.5rem);
  .title { font-weight: bold; }
  &:hover { background: color.adjust($primary, $lightness: 40%); }
}
```

### モジュール

別ファイルの変数・ミックスインを名前空間付きで読み込む

```scss
@use 'variables' as v;

.button { color: v.$primary; }
```
