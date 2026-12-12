---
name:
  en: daisyUI
aliases:
  - daisyui
  - daisy
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: si:daisyui
summary:
  ja: Tailwind CSSのプラグインとして動くコンポーネントライブラリ。btn・card・modalなどの意味のあるクラス名でコンポーネントを組み立て、テーマを切り替えられる。JavaScriptを持たないCSSだけの構成なので、React・Vue・サーバーテンプレートなどどこでも使える。
  en: The most popular component library for Tailwind CSS.
useCases:
  - Tailwind CSS で意味のあるクラス名のコンポーネントを使いたいとき
  - JavaScript なしで複数のテーマを切り替えたいとき
  - サーバーテンプレートでも同じ UI 部品を使いたいとき
links:
  website: https://daisyui.com/
  repo: https://github.com/saadeghi/daisyui
  docs: https://daisyui.com/docs/install/
sources:
  github: saadeghi/daisyui
  npm: daisyui
platforms:
  - web
languages:
  - javascript
relations:
  depends:
    - tailwindcss
  alternatives:
    - shadcn-ui
---

### インストール（Tailwind CSS v4）

```sh
npm i -D daisyui@latest
```

```css
@import "tailwindcss";
@plugin "daisyui";
```

テーマを指定する場合

```css
@plugin "daisyui" {
  themes: light --default, dark --prefersdark;
}
```

### 使い方

```html
<button class="btn btn-primary">Button</button>

<div class="card bg-base-100 shadow-sm">
  <div class="card-body">
    <h2 class="card-title">Card title</h2>
  </div>
</div>

<html data-theme="dark">
```
