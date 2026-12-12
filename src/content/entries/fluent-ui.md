---
name:
  en: Fluent UI
aliases:
  - fluentui
  - '@fluentui/react-components'
  - Fluent UI React v9
  - Fluent 2
category:
  main: web
  sub: ui
tags:
  - oss
  - library
summary:
  ja: MicrosoftのデザインシステムFluent 2を実装したUIコンポーネントライブラリ。Microsoft 365・Teams・Azureポータルなどで使われており、React版（v9）とWeb Components版がある。Microsoft製品と見た目を揃えたい業務アプリで使われる。
  en: Fluent UI is a collection of utilities, React components, and web components for building web applications.
useCases:
  - Microsoft 365 や Teams と見た目を揃えた業務アプリを作りたいとき
  - Teams アプリの UI を作りたいとき
  - Fluent 2 のデザインシステムを React で使いたいとき
links:
  website: https://react.fluentui.dev/
  repo: https://github.com/microsoft/fluentui
  docs: https://react.fluentui.dev/
sources:
  github: microsoft/fluentui
  npm: '@fluentui/react-components'
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
  alternatives:
    - mui
---

### インストール

```sh
npm install @fluentui/react-components
```

### 使い方

アプリ全体を `FluentProvider` で包んでテーマを渡す

```tsx
import { Button, FluentProvider, webLightTheme } from '@fluentui/react-components';

<FluentProvider theme={webLightTheme}>
  <Button appearance="primary">Get started</Button>
</FluentProvider>;
```

### スタイル（Griffel）

```tsx
import { makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  root: { color: tokens.colorBrandForeground1, padding: tokens.spacingHorizontalM },
});
```
