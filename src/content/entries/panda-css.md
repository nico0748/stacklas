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
  ja: Chakra UIチームが作る、ビルド時にアトミックCSSを生成するCSS-in-JS。css()やパターン・レシピを型安全なオブジェクト記法で書き、デザイントークンとテーマを扱える。実行時にスタイルを注入しないためServer Componentsとも使える。2026年9月のv2でOxcベースのRustエンジンになり大幅に高速化した。
  en: Build modern websites using build time and type-safe CSS-in-JS.
useCases:
  - Server Components でも使える型安全な CSS-in-JS を使いたいとき
  - デザイントークンとレシピでデザインシステムを作りたいとき
  - Tailwind のクラス文字列ではなくオブジェクト記法でスタイルを書きたいとき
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

### セットアップ（Vite）

`panda.config.ts` を生成（PostCSS で使う場合は `npx panda init --postcss`）

```sh
npm install -D @pandacss/dev @pandacss/vite
npx panda init
```

`vite.config.ts`（フレームワークのプラグインより前に置く）

```ts
import { defineConfig } from 'vite';
import pandacss from '@pandacss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [pandacss(), react()] });
```

エントリ CSS でレイヤー順を宣言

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

`styled-system/` を再生成（`package.json` の `prepare` に入れておくと型チェックやエディタで参照できる）

```sh
npx panda codegen
```
