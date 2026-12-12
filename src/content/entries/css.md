---
name:
  en: CSS
aliases:
  - Cascading Style Sheets
  - CSS3
category:
  main: web
  sub: css
tags:
  - spec
icon: si:css
summary:
  ja: HTMLの見た目（レイアウト・色・文字・アニメーション）を指定するスタイルシート言語。W3CのCSSワーキンググループがモジュールごとに仕様を策定しており、「CSS3」のような一括の版はない。ネスト・コンテナクエリ・:has()・カスケードレイヤーなど、以前はプリプロセッサやJavaScriptが必要だった機能を主要ブラウザが標準で扱える。
  en: Style sheet language for describing the presentation of web documents.
useCases:
  - Web ページのレイアウトや色・文字の見た目を指定したいとき
  - コンテナクエリや :has() でプリプロセッサなしにスタイルを書きたいとき
  - カスケードレイヤーでスタイルの優先順位を整理したいとき
links:
  website: https://www.w3.org/Style/CSS/
  repo: https://github.com/w3c/csswg-drafts
  docs: https://developer.mozilla.org/ja/docs/Web/CSS
sources:
  github: w3c/csswg-drafts
  versionFrom: none
platforms:
  - web
languages:
  - css
relations:
  pairs:
    - sass
    - postcss
    - tailwindcss
    - stylelint
---

### レイアウト

Flexbox で横並びにし、間隔と揃え位置を指定

```css
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
```

Grid で幅に応じて列数が変わるカード一覧

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.5rem;
}
```

上下左右の中央に置く

```css
.center {
  display: grid;
  place-items: center;
  min-height: 100dvh;
}
```

### カスタムプロパティとダークモード

変数を定義し、`light-dark()` で OS のテーマに合わせて色を切り替える

```css
:root {
  color-scheme: light dark;
  --accent: oklch(60% 0.15 250);
  --bg: light-dark(#ffffff, #111111);
  --text: light-dark(#222222, #eeeeee);
}

body {
  background: var(--bg);
  color: var(--text);
}
```

### ネスト

プリプロセッサなしで入れ子に書ける（`&` は親セレクタ）

```css
.card {
  padding: 1rem;

  &:hover {
    box-shadow: 0 2px 8px rgb(0 0 0 / 0.2);
  }

  .title {
    font-weight: bold;
  }

  @media (width >= 768px) {
    padding: 2rem;
  }
}
```

### コンテナクエリ

画面幅ではなく親要素の幅でスタイルを切り替える

```css
.sidebar {
  container-type: inline-size;
}

@container (width > 400px) {
  .widget {
    display: flex;
  }
}
```

### :has() で親や兄弟を選ぶ

画像を含むカードだけ余白をなくす

```css
.card:has(img) {
  padding: 0;
}
```

不正な入力があるフォームの送信ボタンを薄くする

```css
form:has(:invalid) button[type="submit"] {
  opacity: 0.5;
}
```

### カスケードレイヤー

`@layer` の宣言順で優先度を決め、詳細度の競合を避ける（後の層が優先）

```css
@layer reset, base, components, utilities;

@layer components {
  .btn {
    padding: 0.5rem 1rem;
  }
}

@layer utilities {
  .p-0 {
    padding: 0;
  }
}
```

### 動きを減らす設定への配慮

OS の「動きを減らす」設定が有効なときはアニメーションを止める

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }
}
```
