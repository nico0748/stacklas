---
name:
  en: Chakra UI
aliases:
  - chakra
  - '@chakra-ui/react'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: devicon:chakraui/chakraui-original.svg
summary:
  ja: スタイルプロップとデザイントークンで組み立てるReact向けコンポーネントライブラリ。v3でArk UI（Zag.js）ベースに作り直され、v2とはAPIが大きく異なる。CLIでスニペット（Provider・ラッパー）を生成して使う。
  en: Chakra UI is a component system for building SaaS products with speed.
useCases:
  - スタイルプロップで React の画面を素早く組み立てたいとき
  - デザイントークンでテーマを揃えたいとき
  - 既存の Chakra UI v2 アプリを v3 へ移行したいとき
links:
  website: https://chakra-ui.com/
  repo: https://github.com/chakra-ui/chakra-ui
  docs: https://chakra-ui.com/docs/get-started/installation
sources:
  github: chakra-ui/chakra-ui
  npm: '@chakra-ui/react'
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
  alternatives:
    - ant-design
---

### インストール

```sh
npm install @chakra-ui/react @emotion/react
```

Provider などのスニペットを生成（`components/ui/` に出力）

```sh
npx @chakra-ui/cli snippet add
```

### セットアップと使い方

生成された Provider で包む

```tsx
import { Provider } from '@/components/ui/provider';
import { Button, HStack } from '@chakra-ui/react';

<Provider>
  <HStack gap="4">
    <Button colorPalette="teal">Save</Button>
  </HStack>
</Provider>;
```

### スタイルプロップ

```tsx
<Box bg="bg.muted" p="4" rounded="md" _hover={{ shadow: 'md' }} />
```
