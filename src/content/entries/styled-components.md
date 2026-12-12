---
name:
  en: styled-components
aliases:
  - styled
category:
  main: web
  sub: css
tags:
  - oss
  - library
icon: devicon:styledcomponents/styledcomponents-original.svg
summary:
  ja: タグ付きテンプレートリテラルでコンポーネントにCSSを書くCSS-in-JSの代表格。propsに応じたスタイル切り替えやテーマ機能を持つ。2026年1月のv6.3でReact Server Componentsに対応した（RSCではThemeProviderが効かないなどの制約あり）。
  en: Visual primitives for the component age.
useCases:
  - props やテーマでスタイルが変わる React コンポーネントを作りたいとき
  - 既存の styled-components 製 UI を保守したいとき
  - タグ付きテンプレートで CSS をそのまま書きたいとき
links:
  website: https://styled-components.com/
  repo: https://github.com/styled-components/styled-components
  docs: https://styled-components.com/docs
sources:
  github: styled-components/styled-components
  npm: styled-components
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - react
  alternatives:
    - emotion
---

### インストール

```sh
npm install styled-components
```

### コンポーネントを作る

スタイル専用の props は `$` を付けると DOM に渡らない

```tsx
import styled from 'styled-components';

const Button = styled.button<{ $primary?: boolean }>`
  padding: 0.5em 1em;
  border-radius: 4px;
  color: ${(p) => (p.$primary ? 'white' : 'palevioletred')};
  background: ${(p) => (p.$primary ? 'palevioletred' : 'white')};
`;

<Button $primary>Save</Button>;
```

### テーマ

```tsx
import { ThemeProvider } from 'styled-components';

<ThemeProvider theme={{ main: 'mediumseagreen' }}><App /></ThemeProvider>;

const Title = styled.h1`color: ${(p) => p.theme.main};`;
```
