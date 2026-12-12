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
  ja: Radix UI・Material UI・Floating UIの作者陣が作る、スタイルを持たないReactコンポーネントライブラリ。アクセシビリティと操作性を担い、見た目はTailwind・CSS Modules・素のCSSなど自由に付けられる。2025年12月にv1.0となり、shadcn/uiの土台としても選べる（2026年7月から新規の既定）。
  en: Unstyled UI components for building accessible web apps and design systems.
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
