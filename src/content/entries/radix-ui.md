---
name:
  en: Radix UI
aliases:
  - radix
  - radix-ui
  - '@radix-ui/themes'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: si:radixui
summary:
  ja: スタイルを持たずアクセシビリティ・キーボード操作・フォーカス管理を担うReact用ヘッドレスUIプリミティブ（Primitives）と、スタイル付きのRadix Themesからなる。WorkOSが保守。shadcn/uiの土台として普及したが、同じ開発者らによるBase UIへ移る動きもある。
  en: An open source component library optimized for fast development, easy maintenance, and accessibility.
useCases:
  - アクセシブルな React の UI 部品に自分で見た目を付けたいとき
  - shadcn/ui の土台を Radix UI で構成したいとき
  - Radix Themes でスタイル付きの部品をすぐ使いたいとき
links:
  website: https://www.radix-ui.com/
  repo: https://github.com/radix-ui/primitives
  docs: https://www.radix-ui.com/primitives/docs/overview/introduction
sources:
  github: radix-ui/primitives
  npm: radix-ui
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
---

### Primitives

全プリミティブをまとめたパッケージを入れる

```sh
npm install radix-ui
```

スタイルは自前で付ける（Tailwind CSS など）

```tsx
import { Dialog } from 'radix-ui';

<Dialog.Root>
  <Dialog.Trigger>Open</Dialog.Trigger>
  <Dialog.Portal>
    <Dialog.Overlay className="overlay" />
    <Dialog.Content className="content">
      <Dialog.Title>Title</Dialog.Title>
      <Dialog.Close>Close</Dialog.Close>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>;
```

### Radix Themes

スタイル付きコンポーネント

```sh
npm install @radix-ui/themes
```

```tsx
import '@radix-ui/themes/styles.css';
import { Theme, Button } from '@radix-ui/themes';

<Theme accentColor="indigo">
  <Button>Hello</Button>
</Theme>;
```
