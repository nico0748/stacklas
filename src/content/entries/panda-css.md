---
name:
  en: Panda CSS
aliases:
  - pandacss
  - '@pandacss/dev'
category:
  main: web
  sub: css
tags:
  - oss
  - cli
  - library
summary:
  ja: Chakra UIチームが作る、ビルド時にアトミックCSSを生成するCSS-in-JS。css()やパターン・レシピを型安全なオブジェクト記法で書き、デザイントークンとテーマを扱える。ランタイムを持たないためServer Componentsとも使える。
  en: Build modern websites using build time and type-safe CSS-in-JS.
links:
  website: https://panda-css.com/
  repo: https://github.com/chakra-ui/panda
  docs: https://panda-css.com/docs/overview/getting-started
sources:
  github: chakra-ui/panda
  npm: '@pandacss/dev'
platforms:
  - web
languages:
  - typescript
relations:
  alternatives:
    - tailwindcss
    - vanilla-extract
  pairs:
    - chakra-ui
---

### セットアップ

設定ファイルと PostCSS 設定を生成

```sh
npm i -D @pandacss/dev
npx panda init -p
```

エントリ CSS にレイヤーを宣言

```css
@layer reset, base, tokens, recipes, utilities;
```

### 使い方

```tsx
import { css } from '../styled-system/css';
import { hstack } from '../styled-system/patterns';

<div className={hstack({ gap: '4' })}>
  <p className={css({ fontSize: 'lg', color: 'red.400', _hover: { color: 'red.600' } })}>Hello</p>
</div>;
```

`styled-system/` を再生成

```sh
npx panda codegen
```
