---
name:
  en: Emotion
aliases:
  - '@emotion/react'
  - '@emotion/styled'
  - '@emotion/css'
category:
  main: web
  sub: css
tags:
  - oss
  - library
summary:
  ja: JavaScriptの中でスタイルを書くCSS-in-JSライブラリ。css propとstyled APIを持ち、MUI（v5以降）の既定スタイルエンジンとして広く使われている。実行時にスタイルを生成する方式のため、React Server Componentsでは使えずクライアントコンポーネントにする必要がある。
  en: CSS-in-JS library designed for high performance style composition.
useCases:
  - MUI のスタイルをカスタマイズしたいとき
  - props に応じて JavaScript の中でスタイルを切り替えたいとき
  - css prop でコンポーネントに直接スタイルを書きたいとき
links:
  website: https://emotion.sh/
  repo: https://github.com/emotion-js/emotion
  docs: https://emotion.sh/docs/introduction
sources:
  github: emotion-js/emotion
  npm: '@emotion/react'
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  pairs:
    - react
    - mui
---

### インストール

```sh
npm install @emotion/react @emotion/styled
```

### css prop

```tsx
/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react';

<div css={css`color: hotpink; &:hover { color: tomato; }`}>Hello</div>;
```

### styled

```tsx
import styled from '@emotion/styled';

const Button = styled.button<{ primary?: boolean }>`
  padding: 8px 16px;
  color: ${(p) => (p.primary ? 'white' : 'black')};
  background: ${(p) => (p.primary ? 'royalblue' : 'transparent')};
`;
```
