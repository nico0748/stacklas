---
name:
  en: Alpine.js
aliases:
  - alpine
  - alpinejs
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:alpinejs/alpinejs-original.svg
summary:
  ja: HTMLに x-data / x-on / x-show などの属性を書くだけで状態やイベント処理を足せる軽量JavaScriptフレームワーク。ビルド不要でscriptタグ1行から使え、サーバーレンダリングのページに少しだけ動きを付ける用途で定番。
  en: A rugged, minimal framework for composing JavaScript behavior in your markup.
useCases:
  - サーバーレンダリングのページにちょっとした動きを付けたいとき
  - ビルドなしで script タグ 1 行から状態管理を足したいとき
  - Laravel や Rails のテンプレートにドロップダウンやタブを付けたいとき
links:
  website: https://alpinejs.dev/
  repo: https://github.com/alpinejs/alpine
  docs: https://alpinejs.dev/start-here
sources:
  github: alpinejs/alpine
  npm: alpinejs
platforms:
  - web
languages:
  - javascript
relations:
  pairs:
    - htmx
    - tailwindcss
    - laravel
---

### 導入

CDN から読み込む（`<head>` 内）

```html
<script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
```

npm で入れる場合

```sh
npm install alpinejs
```

```js
import Alpine from 'alpinejs';
window.Alpine = Alpine;
Alpine.start();
```

### 基本の属性

状態・クリック・表示切り替え

```html
<div x-data="{ open: false }">
  <button @click="open = !open">Toggle</button>
  <div x-show="open">Contents...</div>
</div>
```

入力とバインド・ループ

```html
<div x-data="{ q: '', items: ['foo', 'bar'] }">
  <input x-model="q">
  <template x-for="item in items.filter(i => i.includes(q))">
    <li x-text="item"></li>
  </template>
</div>
```
