---
name:
  en: Vuetify
aliases:
  - vuetify
category:
  main: web
  sub: ui
tags:
  - oss
  - library
icon: devicon:vuetify/vuetify-original.svg
summary:
  ja: Material Designに基づくVue向けの大規模UIコンポーネントフレームワーク。データテーブル・フォーム・日付ピッカーなど豊富なコンポーネントとテーマ・レイアウト機能を持ち、Vueの管理画面や業務アプリで定番。
  en: Vue Component Framework.
useCases:
  - Material Design に沿った Vue の管理画面を作りたいとき
  - データテーブルや日付ピッカーを Vue アプリで使いたいとき
  - レイアウトやテーマ機能が揃った Vue の UI を使いたいとき
links:
  website: https://vuetifyjs.com/
  repo: https://github.com/vuetifyjs/vuetify
  docs: https://vuetifyjs.com/getting-started/installation/
sources:
  github: vuetifyjs/vuetify
  npm: vuetify
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - vue
  pairs:
    - nuxt
---

### プロジェクト作成

```sh
npm create vuetify@latest
```

### 既存アプリに追加

```ts
import { createApp } from 'vue';
import { createVuetify } from 'vuetify';
import 'vuetify/styles';
import App from './App.vue';

createApp(App).use(createVuetify()).mount('#app');
```

### 使い方

```html
<v-btn color="primary" @click="save">Save</v-btn>
<v-text-field v-model="name" label="Name" />
<v-data-table :headers="headers" :items="items" />
```
