---
name:
  en: vanilla-extract
aliases:
  - '@vanilla-extract/css'
  - vanilla extract
category:
  main: web
  sub: css
tags:
  - oss
  - library
icon: si:vanillaextract
summary:
  ja: TypeScriptでスタイルを書き、ビルド時に静的なCSSファイルへ変換する「ゼロランタイム」のCSS-in-TS。型安全なテーマ変数やバリアント（recipes）を持ち、実行時コストがないためServer Componentsとも組み合わせられる。
  en: Zero-runtime Stylesheets-in-TypeScript.
useCases:
  - TypeScript で型安全にスタイルとテーマを書きたいとき
  - Server Components でもゼロランタイムの CSS-in-TS を使いたいとき
  - CSS Modules より型の効くスタイル管理をしたいとき
links:
  website: https://vanilla-extract.style/
  repo: https://github.com/vanilla-extract-css/vanilla-extract
  docs: https://vanilla-extract.style/documentation/getting-started/
sources:
  github: vanilla-extract-css/vanilla-extract
  npm: '@vanilla-extract/css'
platforms:
  - web
languages:
  - typescript
relations:
  alternatives:
    - css-modules
    - styled-components
  pairs:
    - vite
---

### インストール（Vite）

```sh
npm install @vanilla-extract/css
npm install -D @vanilla-extract/vite-plugin
```

```ts
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';

export default { plugins: [vanillaExtractPlugin()] };
```

### スタイルを書く（*.css.ts）

```ts
import { createTheme, style } from '@vanilla-extract/css';

export const [themeClass, vars] = createTheme({ color: { brand: 'royalblue' } });

export const button = style({
  padding: 12,
  color: vars.color.brand,
  ':hover': { opacity: 0.8 },
});
```

```tsx
import { button, themeClass } from './styles.css';

<div className={themeClass}><button className={button}>Save</button></div>;
```
