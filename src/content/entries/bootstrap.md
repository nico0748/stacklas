---
name:
  en: Bootstrap
aliases:
  - twbs
  - bootstrap5
category:
  main: web
  sub: css
tags:
  - oss
  - library
icon: devicon:bootstrap/bootstrap-original.svg
summary:
  ja: 12カラムのグリッドと、ボタン・フォーム・ナビ・モーダルなどのコンポーネントを持つ定番のCSSフレームワーク。クラスを付けるだけでレスポンシブな画面を作れ、管理画面や業務システムで今も非常に広く使われている。v5からjQuery不要。
  en: The most popular HTML, CSS, and JS library in the world.
useCases:
  - デザイナーなしで管理画面や業務システムの見た目を整えたいとき
  - クラスを付けるだけでレスポンシブなレイアウトを作りたいとき
  - モーダルやフォームなど定番の部品をすぐ使いたいとき
links:
  website: https://getbootstrap.com/
  repo: https://github.com/twbs/bootstrap
  docs: https://getbootstrap.com/docs/
sources:
  github: twbs/bootstrap
  npm: bootstrap
platforms:
  - web
languages:
  - javascript
relations:
  alternatives:
    - tailwindcss
  pairs:
    - sass
---

### 導入

CDN（CSS と、ドロップダウン等に必要な JS）

```html
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/js/bootstrap.bundle.min.js"></script>
```

npm で入れる場合

```sh
npm install bootstrap
```

```js
import 'bootstrap/dist/css/bootstrap.min.css';
import * as bootstrap from 'bootstrap';
```

### グリッドとコンポーネント

```html
<div class="container">
  <div class="row">
    <div class="col-md-8">Main</div>
    <div class="col-md-4">Side</div>
  </div>
  <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#m">Open</button>
</div>
```
