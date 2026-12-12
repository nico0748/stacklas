---
name:
  en: React Aria
aliases:
  - react-aria-components
  - react-aria
  - React Spectrum
category:
  main: web
  sub: ui
tags:
  - oss
  - library
summary:
  ja: Adobeが開発する、アクセシビリティと国際化（多言語・日付・右から左表記）に強いReact用のヘッドレスUIライブラリ。スタイル無しのReact Aria Componentsと低レベルのフック群があり、Adobeのデザインシステム React Spectrum やHeroUIの土台になっている。Apache-2.0。
  en: Build accessible design systems and component libraries.
useCases:
  - 国際化と右から左表記に対応した React の UI を作りたいとき
  - アクセシビリティ要件の厳しいデザインシステムを作りたいとき
  - フック単位で UI の振る舞いを細かく組み立てたいとき
links:
  website: https://react-spectrum.adobe.com/react-aria/index.html
  repo: https://github.com/adobe/react-spectrum
  docs: https://react-spectrum.adobe.com/react-aria/getting-started.html
sources:
  github: adobe/react-spectrum
  npm: react-aria-components
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
  alternatives:
    - radix-ui
    - base-ui
---

### インストール

```sh
npm install react-aria-components
```

### ダイアログ

```tsx
import { Button, Dialog, DialogTrigger, Heading, Modal } from 'react-aria-components';

<DialogTrigger>
  <Button>Sign up…</Button>
  <Modal>
    <Dialog>
      <Heading slot="title">Sign up</Heading>
      <Button slot="close">Close</Button>
    </Dialog>
  </Modal>
</DialogTrigger>;
```

### 状態に応じたスタイル

className に関数を渡すか、`data-pressed` などの属性を CSS で参照する

```tsx
<Button className={({ isPressed }) => (isPressed ? 'bg-blue-700' : 'bg-blue-600')}>Save</Button>
```
