---
name:
  en: Headless UI
aliases:
  - headlessui
  - '@headlessui/react'
  - '@headlessui/vue'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: si:headlessui
summary:
  ja: Tailwind CSSの開発元（Tailwind Labs）が作る、スタイルを持たないアクセシブルなUIコンポーネント集。Menu・Listbox・Combobox・Dialog・Tabsなどの振る舞いとキーボード操作だけを提供し、見た目はTailwindのクラスで付ける。React版とVue版がある。
  en: Completely unstyled, fully accessible UI components, designed to integrate beautifully with Tailwind CSS.
useCases:
  - Tailwind CSS で見た目を付けるアクセシブルなメニューやダイアログを作りたいとき
  - Vue でもヘッドレスな UI 部品を使いたいとき
  - キーボード操作に対応したコンボボックスを手早く作りたいとき
links:
  website: https://headlessui.com/
  repo: https://github.com/tailwindlabs/headlessui
  docs: https://headlessui.com/react/menu
sources:
  github: tailwindlabs/headlessui
  npm: '@headlessui/react'
platforms:
  - web
languages:
  - typescript
relations:
  pairs:
    - tailwindcss
    - react
    - vue
  alternatives:
    - radix-ui
---

### インストール

```sh
npm install @headlessui/react
```

### ドロップダウンメニュー

状態は `data-focus` などの属性で受け取り、Tailwind のバリアントで装飾する

```tsx
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';

<Menu>
  <MenuButton>Options</MenuButton>
  <MenuItems anchor="bottom" className="rounded bg-white shadow">
    <MenuItem>
      <a className="block px-4 py-2 data-focus:bg-blue-100" href="/settings">Settings</a>
    </MenuItem>
  </MenuItems>
</Menu>;
```

### ダイアログ

```tsx
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';

<Dialog open={isOpen} onClose={() => setIsOpen(false)} className="relative z-50">
  <div className="fixed inset-0 flex items-center justify-center p-4">
    <DialogPanel className="max-w-lg bg-white p-8">
      <DialogTitle className="font-bold">Deactivate account</DialogTitle>
    </DialogPanel>
  </div>
</Dialog>;
```
