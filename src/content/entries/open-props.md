---
name:
  en: Open Props
aliases:
  - open-props
category:
  main: web
  sub: css
tags:
  - oss
  - library
summary:
  ja: 色・余白・角丸・影・アニメーション・フォントなどのデザイントークンをCSSカスタムプロパティ（変数）として提供するライブラリ。クラスではなく var(--size-3) のように変数を使うので、素のCSSや任意のフレームワークと組み合わせられる。
  en: Supercharged CSS variables.
useCases:
  - 素の CSS で一貫した余白や色のデザイントークンを使いたいとき
  - クラスを増やさずに変数だけで見た目を揃えたいとき
  - 任意のフレームワークにデザイントークンを持ち込みたいとき
links:
  website: https://open-props.style/
  repo: https://github.com/argyleink/open-props
  docs: https://open-props.style/#getting-started
sources:
  github: argyleink/open-props
  npm: open-props
platforms:
  - web
relations:
  pairs:
    - postcss
---

### 導入

```sh
npm install open-props
```

```css
@import "open-props/style";
@import "open-props/normalize";
```

CDN から読み込む場合

```css
@import "https://unpkg.com/open-props";
```

### 使い方

```css
.card {
  padding: var(--size-4);
  border-radius: var(--radius-3);
  box-shadow: var(--shadow-2);
  color: var(--gray-9);
  font-family: var(--font-sans);
}
```
