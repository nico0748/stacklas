---
name:
  en: Ant Design
aliases:
  - antd
  - ant-design
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: devicon:antdesign/antdesign-original.svg
summary:
  ja: Ant Group発の企業向けUIデザイン言語とReact実装（antd）。テーブル・フォーム・日付選択など管理画面向けコンポーネントが充実し、Design Tokenによるテーマ変更と国際化に対応。管理画面テンプレートのAnt Design Proもある。
  en: An enterprise-class UI design language and React UI library.
useCases:
  - React で管理画面を素早く作りたいとき
  - テーブルやフォームが多い業務アプリを作りたいとき
  - Ant Design Pro の雛形から管理画面を始めたいとき
links:
  website: https://ant.design/
  repo: https://github.com/ant-design/ant-design
  docs: https://ant.design/docs/react/introduce
sources:
  github: ant-design/ant-design
  npm: antd
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
---

### インストール

```sh
npm install antd
```

### 使い方

```tsx
import { Button, DatePicker, Space } from 'antd';

<Space>
  <Button type="primary">Primary</Button>
  <DatePicker />
</Space>;
```

### テーマ

Design Token で全体の色や角丸を変更

```tsx
import { ConfigProvider } from 'antd';

<ConfigProvider theme={{ token: { colorPrimary: '#00b96b', borderRadius: 4 } }}>
  <App />
</ConfigProvider>;
```
