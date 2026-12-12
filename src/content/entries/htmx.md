---
name:
  en: htmx
aliases:
  - htmx.org
  - hx
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: devicon:htmx/htmx-original.svg
summary:
  ja: HTML属性（hx-get / hx-post / hx-swap など）だけでAJAX・部分更新を行う軽量ライブラリ。サーバーがHTML断片を返す設計で、任意のバックエンドと組み合わせられる。2026年8月にfetchベースのv4が出たが、npmのlatestは当面v2（v4はnextタグ）。
  en: High power tools for HTML.
useCases:
  - SPA を作らずにサーバーレンダリングのページを部分更新したいとき
  - Django や Go などのバックエンドに動的な UI を足したいとき
  - JavaScript をほぼ書かずに AJAX 処理を実装したいとき
links:
  website: https://htmx.org/
  repo: https://github.com/bigskysoftware/htmx
  docs: https://htmx.org/docs/
sources:
  github: bigskysoftware/htmx
  npm: htmx.org
  versionFrom: github
platforms:
  - web
languages:
  - javascript
relations:
  pairs:
    - django
    - flask
    - rails
    - laravel
---

### 導入

npm でインストール（`htmx` は別の古いパッケージなので注意）

```sh
npm install htmx.org
```

v4 を使う場合

```sh
npm install htmx.org@next
```

### 基本の属性

クリックで POST し、返ってきた HTML でボタン自身を置き換える

```html
<button hx-post="/clicked" hx-swap="outerHTML">Click Me</button>
```

入力のたびに検索して結果を別要素へ差し込む

```html
<input name="q" hx-get="/search" hx-trigger="input changed delay:300ms" hx-target="#results">
<div id="results"></div>
```

### フォーム

フォームを送信し、結果でフォームを置き換える

```html
<form hx-post="/contacts" hx-target="this" hx-swap="outerHTML">
  <input name="email">
  <button>Save</button>
</form>
```
