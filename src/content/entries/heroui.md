---
name:
  en: HeroUI
aliases:
  - NextUI
  - '@heroui/react'
  - '@nextui-org/react'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: si:heroui
summary:
  ja: React AriaのアクセシビリティとTailwind CSS v4のスタイルを組み合わせたReact向けUIコンポーネントライブラリ（旧NextUI）。v3でProvider不要になり、Card.Headerのような複合コンポーネントAPIになった。ランタイムのCSS-in-JSを持たない。
  en: Beautiful, fast and modern React UI library.
useCases:
  - Tailwind CSS v4 で装飾された React の UI 部品を使いたいとき
  - React Aria のアクセシビリティを活かした画面を作りたいとき
  - 既存の NextUI アプリを移行したいとき
links:
  website: https://heroui.com/
  repo: https://github.com/heroui-inc/heroui
  docs: https://heroui.com/docs/react/getting-started/quick-start
sources:
  github: heroui-inc/heroui
  npm: '@heroui/react'
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
    - tailwindcss
    - react-aria
  alternatives:
    - mui
    - chakra-ui
---

### インストール

```sh
npm i @heroui/styles @heroui/react
```

`globals.css`（tailwindcss を先に読み込む）

```css
@import "tailwindcss";
@import "@heroui/styles";
```

### 使い方

```tsx
import { Button } from '@heroui/react';

export function App() {
  return <Button onPress={() => console.log('pressed')}>My Button</Button>;
}
```
