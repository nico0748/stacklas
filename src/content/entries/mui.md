---
name:
  en: Material UI
aliases:
  - mui
  - '@mui/material'
  - material-ui
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: devicon:materialui/materialui-original.svg
summary:
  ja: GoogleのMaterial Designを実装したReactコンポーネントライブラリ（MUI社）。コンポーネント数とテーマ機能が豊富で業務アプリで広く使われる。コアはMITだが、データグリッド・日付ピッカー等のMUI XはPro/Premiumが有料ライセンス。
  en: Comprehensive React component library that implements Google's Material Design.
useCases:
  - Material Design に沿った React の業務アプリを作りたいとき
  - テーマで全体の色やフォントを一括で変えたいとき
  - データグリッドや日付ピッカーが必要な画面を作りたいとき
links:
  website: https://mui.com/material-ui/
  repo: https://github.com/mui/material-ui
  docs: https://mui.com/material-ui/getting-started/
sources:
  github: mui/material-ui
  npm: '@mui/material'
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - react
  alternatives:
    - shadcn-ui
    - chakra-ui
    - mantine
    - ant-design
---

### インストール

Emotion（既定のスタイルエンジン）と一緒に入れる

```sh
npm install @mui/material @emotion/react @emotion/styled
```

### 使い方

```tsx
import Button from '@mui/material/Button';

<Button variant="contained">Hello</Button>;
```

### テーマ

テーマを作って全体に適用

```tsx
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const theme = createTheme({ palette: { primary: { main: '#1976d2' } } });

<ThemeProvider theme={theme}>
  <CssBaseline />
  <App />
</ThemeProvider>;
```

### sx プロップ

テーマ値を使ったその場のスタイル

```tsx
<Box sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 1 }} />
```
