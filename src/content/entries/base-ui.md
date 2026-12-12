---
name:
  en: Base UI
aliases:
  - '@base-ui/react'
  - '@base-ui-components/react'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
summary:
  ja: Radix UI・Material UI・Floating UIの作者陣が作る、スタイルなしのReactコンポーネントライブラリ。アクセシビリティと操作性を担い、見た目はTailwindや素のCSSで自由に付けられる。2025年12月にv1.0。shadcn/uiの新規既定の土台（2026年7月〜）。
  en: Unstyled UI components for building accessible web apps and design systems.
useCases:
  - 見た目を自由に付けられるアクセシブルな React 部品を使いたいとき
  - shadcn/ui の土台を Base UI で構成したいとき
  - Tailwind でスタイルを付けたヘッドレス UI を作りたいとき
links:
  website: https://base-ui.com/
  repo: https://github.com/mui/base-ui
  docs: https://base-ui.com/react/overview/quick-start
sources:
  github: mui/base-ui
  npm: '@base-ui/react'
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
  alternatives:
    - radix-ui
    - headless-ui
  pairs:
    - shadcn-ui
---

### インストール

```sh
npm i @base-ui/react
```

### ポップオーバー

コンポーネントごとにサブパスから読み込み、パーツを組み合わせる

```tsx
import { Popover } from '@base-ui/react/popover';

<Popover.Root>
  <Popover.Trigger className="btn">Notifications</Popover.Trigger>
  <Popover.Portal>
    <Popover.Positioner sideOffset={8}>
      <Popover.Popup className="popup">
        <Popover.Title>Notifications</Popover.Title>
        <Popover.Description>You are all caught up.</Popover.Description>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
</Popover.Root>;
```

状態は `data-open` などの属性で CSS から参照できる

```css
.popup[data-open] { opacity: 1; }
```
