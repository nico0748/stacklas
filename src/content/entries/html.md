---
name:
  en: HTML
aliases:
  - HTML5
  - HTML Living Standard
category:
  main: web
  sub: frontend
tags:
  - spec
icon: devicon:html5/html5-original.svg
summary:
  ja: Webページの構造と意味を記述するマークアップ言語。2019年以降はWHATWGが「HTML Living Standard」として版番号なしで継続的に更新し、ブラウザはこの仕様に沿って解析・描画する。見出し・ランドマーク・フォームなどの要素を意味どおりに使うことが、アクセシビリティとSEOの土台になる。
  en: The markup language of the web, maintained by WHATWG as a living standard.
useCases:
  - Web ページの構造を意味の合った要素で組み立てたいとき
  - アクセシビリティや SEO の土台を整えたいとき
  - JavaScript なしで使えるフォームを作りたいとき
links:
  website: https://html.spec.whatwg.org/
  repo: https://github.com/whatwg/html
  docs: https://developer.mozilla.org/ja/docs/Web/HTML
sources:
  github: whatwg/html
  versionFrom: none
platforms:
  - web
languages:
  - html
relations:
  pairs:
    - css
    - javascript
    - htmx
---

### 基本の雛形

文字コード・ビューポート・言語を指定した最小構成

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ページタイトル</title>
  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/main.js"></script>
</head>
<body>
  <h1>見出し</h1>
</body>
</html>
```

### レイアウト用の要素

`div` の代わりに意味を持つ要素で骨組みを作る（スクリーンリーダーがランドマークとして扱う）

```html
<header>
  <nav aria-label="メイン">
    <a href="/">ホーム</a>
    <a href="/docs" aria-current="page">ドキュメント</a>
  </nav>
</header>
<main>
  <article>
    <h2>記事タイトル</h2>
    <p>本文</p>
  </article>
  <aside>関連リンク</aside>
</main>
<footer>&copy; 2026 Example</footer>
```

### フォーム部品

`label` で入力欄と結びつけ、`type` と `required` でブラウザ標準の入力検証を使う

```html
<form action="/signup" method="post">
  <label for="email">メールアドレス</label>
  <input id="email" name="email" type="email" required autocomplete="email">

  <label for="plan">プラン</label>
  <select id="plan" name="plan">
    <option value="free">無料</option>
    <option value="pro">Pro</option>
  </select>

  <label>
    <input type="checkbox" name="agree" required> 利用規約に同意する
  </label>
  <button type="submit">登録</button>
</form>
```

### 画像

代替テキストとサイズを必ず指定し、画面外の画像は遅延読み込みにする

```html
<picture>
  <source srcset="/hero.avif" type="image/avif">
  <img src="/hero.jpg" alt="夕暮れの海岸" width="1200" height="600" loading="lazy">
</picture>
```

### ブラウザ標準の UI 部品

折りたたみ（同じ `name` を付けると1つだけ開くアコーディオンになる）

```html
<details name="faq">
  <summary>料金はかかりますか？</summary>
  <p>基本機能は無料です。</p>
</details>
```

ポップオーバー（ボタンで開閉し、外側クリックや Esc で閉じる）

```html
<button popovertarget="menu">メニュー</button>
<div id="menu" popover>
  <a href="/settings">設定</a>
</div>
```

モーダルダイアログ（`showModal()` で開き、`method="dialog"` のフォーム送信で閉じる）

```html
<dialog id="confirm">
  <form method="dialog">
    <p>削除しますか？</p>
    <button value="cancel">キャンセル</button>
    <button value="ok">削除</button>
  </form>
</dialog>
<button onclick="document.getElementById('confirm').showModal()">削除</button>
```
