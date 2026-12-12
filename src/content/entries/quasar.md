---
name:
  en: Quasar
aliases:
  - quasar framework
  - '@quasar/cli'
category:
  main: web
  sub: ui
tags:
  - oss
  - framework
  - cli
icon: devicon:quasar/quasar-original.svg
summary:
  ja: Material Design系の豊富なUIコンポーネントと、同じコードからSPA・SSR・PWA・モバイル（Capacitor/Cordova）・デスクトップ（Electron）・ブラウザ拡張を作れるビルドCLIを備えたVueフレームワーク。
  en: Build high-performance VueJS user interfaces in record time.
useCases:
  - Vue の同じコードから SPA とモバイルアプリを作りたいとき
  - Electron でデスクトップアプリも Vue で作りたいとき
  - Material Design の部品で Vue の管理画面を作りたいとき
links:
  website: https://quasar.dev/
  repo: https://github.com/quasarframework/quasar
  docs: https://quasar.dev/start/quick-start
sources:
  github: quasarframework/quasar
  npm: quasar
platforms:
  - web
  - ios
  - android
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  depends:
    - vue
  alternatives:
    - vuetify
  pairs:
    - electron
---

### プロジェクト作成

```sh
npm init quasar
cd quasar-project
npx quasar dev
```

### ビルドモード

```sh
npx quasar build
npx quasar dev -m pwa
npx quasar dev -m electron
npx quasar build -m capacitor -T android
```

### コンポーネント

```html
<q-btn color="primary" label="Save" @click="save" />
<q-input v-model="name" label="Name" filled />
<q-table :rows="rows" :columns="columns" row-key="id" />
```
