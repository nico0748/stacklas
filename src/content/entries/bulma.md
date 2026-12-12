---
name:
  en: Bulma
aliases:
  - bulma
category:
  main: web
  sub: css
tags:
  - oss
  - library
icon: devicon:bulma/bulma-plain.svg
summary:
  ja: Flexboxベースの、JavaScriptを含まないCSSだけのフレームワーク。columns・button・cardなど読みやすいクラス名で組み立てられ、v1.0からCSS変数によるテーマ・ダークモードに対応した。Sassでカスタマイズできる。
  en: The modern CSS framework that just works.
useCases:
  - JavaScript を含まない CSS だけのフレームワークで画面を組みたいとき
  - 読みやすいクラス名で手早くページを作りたいとき
  - CSS 変数でテーマやダークモードを切り替えたいとき
links:
  website: https://bulma.io/
  repo: https://github.com/jgthms/bulma
  docs: https://bulma.io/documentation/
sources:
  github: jgthms/bulma
  npm: bulma
platforms:
  - web
relations:
  alternatives:
    - bootstrap
  pairs:
    - sass
---

### 導入

CDN から読み込む

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bulma@1.0.4/css/bulma.min.css">
```

npm + Sass で使う場合

```sh
npm install bulma
```

```scss
@use "bulma/sass";
```

### 使い方

```html
<div class="columns">
  <div class="column is-two-thirds">Main</div>
  <div class="column">Side</div>
</div>
<button class="button is-primary">Save</button>
```
