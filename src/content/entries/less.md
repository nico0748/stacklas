---
name:
  en: Less
aliases:
  - less.js
  - lessc
category:
  main: web
  sub: css
tags:
  - oss
  - cli
icon: devicon:less/less-plain-wordmark.svg
summary:
  ja: 変数・ミックスイン・ネスト・演算を持つCSSプリプロセッサ。JavaScriptで実装されており、Bootstrap 3やAnt Design v4までの標準スタイルに使われていた。新規ではSassや素のCSSが選ばれることが多いが、既存プロジェクトで今も使われる。Apache-2.0。
  en: Leaner CSS — a backwards-compatible language extension for CSS.
useCases:
  - 既存の Less で書かれたスタイルを保守したいとき
  - Ant Design v4 以前のテーマ変数を上書きしたいとき
  - 変数やミックスインで古いプロジェクトの CSS を整理したいとき
links:
  website: https://lesscss.org/
  repo: https://github.com/less/less.js
  docs: https://lesscss.org/features/
sources:
  github: less/less.js
  npm: less
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  alternatives:
    - sass
---

### インストール・コンパイル

```sh
npm install -D less
npx lessc styles.less styles.css
```

圧縮して出力（clean-css プラグインが必要）

```sh
npm install -D less-plugin-clean-css
npx lessc --clean-css styles.less styles.min.css
```

### 基本の書き方

```less
@primary: #1890ff;

.rounded(@r: 4px) {
  border-radius: @r;
}

.button {
  color: @primary;
  .rounded(6px);
  &:hover { color: darken(@primary, 10%); }
}
```
