---
name:
  en: Flowbite
aliases:
  - flowbite
  - flowbite-react
  - flowbite-svelte
category:
  main: web
  sub: ui
tags:
  - oss
  - library
summary:
  ja: Tailwind CSSのユーティリティクラスで作られたUIコンポーネント集。モーダル・ドロップダウンなどの動きは付属のJavaScriptとdata属性で付け、React・Vue・Svelte・Angular向けのラッパーもある。コンポーネント本体はMITで、追加のブロック集などは有料版（Flowbite Pro）。
  en: Open-source UI component library based on Tailwind CSS.
useCases:
  - Tailwind CSS で作られた UI 部品をコピーして使いたいとき
  - data 属性だけでモーダルやドロップダウンを動かしたいとき
  - React や Vue などフレームワークを問わず同じデザインを使いたいとき
links:
  website: https://flowbite.com/
  repo: https://github.com/themesberg/flowbite
  docs: https://flowbite.com/docs/getting-started/introduction/
sources:
  github: themesberg/flowbite
  npm: flowbite
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  depends:
    - tailwindcss
  alternatives:
    - daisyui
---

### インストール（Tailwind CSS v4）

```sh
npm install flowbite
```

メインの CSS にテーマ・プラグイン・ソースを追加

```css
@import "tailwindcss";
@import "flowbite/src/themes/default";
@plugin "flowbite/plugin";
@source "../node_modules/flowbite";
```

`</body>` の直前で JavaScript を読み込む

```html
<script src="../path/to/flowbite/dist/flowbite.min.js"></script>
```

### data 属性で動かす

```html
<button data-modal-target="my-modal" data-modal-toggle="my-modal" class="rounded-lg bg-blue-700 px-5 py-2.5 text-white">
  Open modal
</button>
<div id="my-modal" tabindex="-1" aria-hidden="true" class="hidden">...</div>
```
