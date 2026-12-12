---
name:
  en: UnoCSS
aliases:
  - unocss
  - uno
category:
  main: web
  sub: css
tags:
  - oss
  - library
icon: si:unocss
summary:
  ja: 使われたクラスだけをオンデマンドで生成するアトミックCSSエンジン。ルールをプリセットとして差し替えられ、Tailwind互換（presetWind3/presetWind4）・アイコン（presetIcons）・属性モードなどを組み合わせられる。Vite・Nuxtとの統合が強い。
  en: The instant on-demand atomic CSS engine.
useCases:
  - Vite や Nuxt で高速にアトミック CSS を生成したいとき
  - Tailwind 互換のクラスに独自ルールを足したいとき
  - アイコンを CSS クラスで手軽に使いたいとき
links:
  website: https://unocss.dev/
  repo: https://github.com/unocss/unocss
  docs: https://unocss.dev/guide/
sources:
  github: unocss/unocss
  npm: unocss
platforms:
  - web
languages:
  - typescript
relations:
  alternatives:
    - tailwindcss
  pairs:
    - vite
    - nuxt
---

### Vite に導入

```sh
npm install -D unocss
```

`vite.config.ts`

```ts
import UnoCSS from 'unocss/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [UnoCSS()] });
```

エントリで生成 CSS を読み込む

```ts
import 'virtual:uno.css';
```

### 設定

`uno.config.ts`

```ts
import { defineConfig, presetIcons, presetWind3 } from 'unocss';

export default defineConfig({
  presets: [presetWind3(), presetIcons()],
  shortcuts: { btn: 'px-4 py-1 rounded bg-blue-500 text-white hover:bg-blue-700' },
});
```
