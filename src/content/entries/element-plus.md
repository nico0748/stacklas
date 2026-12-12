---
name:
  en: Element Plus
aliases:
  - element-plus
  - Element UI
category:
  main: web
  sub: ui
tags:
  - oss
  - library
summary:
  ja: Vue 3向けのデスクトップ用UIコンポーネントライブラリ（Vue 2用Element UIの後継）。テーブル・フォーム・ツリー・日付選択など管理画面向けの部品が揃い、中国や日本の業務システムで広く使われている。
  en: A Vue 3 based component library for designers and developers.
useCases:
  - Vue 3 で業務システムの管理画面を作りたいとき
  - Element UI の Vue 2 アプリを Vue 3 へ移行したいとき
  - テーブルや日付選択が多い画面を素早く作りたいとき
links:
  website: https://element-plus.org/
  repo: https://github.com/element-plus/element-plus
  docs: https://element-plus.org/en-US/guide/installation
sources:
  github: element-plus/element-plus
  npm: element-plus
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - vue
  alternatives:
    - vuetify
---

### インストール

```sh
npm install element-plus
```

全体を登録する場合

```ts
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';

app.use(ElementPlus);
```

使うコンポーネントだけ自動 import する場合

```sh
npm install -D unplugin-vue-components unplugin-auto-import
```

### 使い方

```html
<el-button type="primary">Primary</el-button>

<el-table :data="tableData">
  <el-table-column prop="date" label="Date" />
  <el-table-column prop="name" label="Name" />
</el-table>
```
