---
name:
  en: CSS Modules
aliases:
  - css-modules
  - .module.css
category:
  main: web
  sub: css
tags:
  - oss
  - spec
icon: si:cssmodules
summary:
  ja: クラス名をファイル単位のローカルスコープにするCSSの書き方（仕様）。*.module.css をJavaScriptからimportすると一意なクラス名に変換されるため、名前の衝突を気にせず普通のCSSが書ける。Vite・Next.js・webpack（css-loader）などが標準で対応している。
  en: CSS files in which all class names and animation names are scoped locally by default.
useCases:
  - コンポーネントごとにクラス名の衝突を避けて普通の CSS を書きたいとき
  - CSS-in-JS を使わずにスタイルをスコープ化したいとき
  - Next.js や Vite で追加ライブラリなしにスタイルを分けたいとき
links:
  repo: https://github.com/css-modules/css-modules
  docs: https://github.com/css-modules/css-modules#readme
sources:
  github: css-modules/css-modules
  versionFrom: none
platforms:
  - web
languages:
  - javascript
relations:
  pairs:
    - vite
    - nextjs
    - webpack
---

### 書き方

`Button.module.css`

```css
.button {
  padding: 8px 16px;
}

.primary {
  composes: button;
  background: royalblue;
  color: white;
}
```

### 使い方

```tsx
import styles from './Button.module.css';

<button className={styles.primary}>Save</button>;
```

### Vite の設定（任意）

ケバブケースのクラス名をキャメルケースで参照する

```ts
export default {
  css: { modules: { localsConvention: 'camelCaseOnly' } },
};
```
