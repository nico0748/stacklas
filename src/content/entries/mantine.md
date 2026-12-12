---
name:
  en: Mantine
aliases:
  - '@mantine/core'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: si:mantine
summary:
  ja: 100以上のコンポーネントと70以上のフックを備えたReact向けUIライブラリ。CSS Modulesベースでランタイムのスタイル計算が無く、フォーム・日付・通知・リッチテキストなどの拡張パッケージも揃う。MITライセンス。
  en: A fully featured React components library.
useCases:
  - フォームや日付・通知など多くの部品が揃った React UI を使いたいとき
  - ランタイムのスタイル計算なしで React の UI を作りたいとき
  - 便利なフック集もまとめて使いたいとき
links:
  website: https://mantine.dev/
  repo: https://github.com/mantinedev/mantine
  docs: https://mantine.dev/getting-started/
sources:
  github: mantinedev/mantine
  npm: '@mantine/core'
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
  alternatives:
    - chakra-ui
---

### インストール

```sh
npm install @mantine/core @mantine/hooks
```

### セットアップ

スタイルを読み込み、MantineProvider で包む

```tsx
import '@mantine/core/styles.css';
import { MantineProvider, Button } from '@mantine/core';

export default function App() {
  return (
    <MantineProvider>
      <Button variant="filled">Hello</Button>
    </MantineProvider>
  );
}
```

### フック

```tsx
import { useDisclosure } from '@mantine/hooks';

const [opened, { open, close, toggle }] = useDisclosure(false);
```
