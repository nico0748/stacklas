---
name:
  en: Pinia
aliases:
  - pinia
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:pinia
summary:
  ja: Vue公式の状態管理ライブラリ（Vuexの後継）。defineStoreでstate・getters・actionsを定義し、Composition API風のsetupストアも書ける。型推論が効き、Vue DevToolsやNuxtと統合されている。
  en: Intuitive, type safe, light and flexible Store for Vue.
useCases:
  - Vue 3 アプリで共有する状態を管理したいとき
  - Vuex から公式の後継へ移行したいとき
  - 型推論の効く状態管理を Nuxt で使いたいとき
links:
  website: https://pinia.vuejs.org/
  repo: https://github.com/vuejs/pinia
  docs: https://pinia.vuejs.org/introduction.html
sources:
  github: vuejs/pinia
  npm: pinia
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - vue
  pairs:
    - nuxt
---

### セットアップ

Pinia 4 からは `@vue/devtools-api` も一緒に入れる

```sh
npm install pinia @vue/devtools-api
```

```ts
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';

createApp(App).use(createPinia()).mount('#app');
```

### ストアを定義

```ts
import { defineStore } from 'pinia';

export const useCounterStore = defineStore('counter', {
  state: () => ({ count: 0 }),
  getters: { double: (state) => state.count * 2 },
  actions: {
    increment() { this.count++; },
  },
});
```

### コンポーネントで使う

分割代入でリアクティブを保つには `storeToRefs` を使う

```ts
import { storeToRefs } from 'pinia';

const store = useCounterStore();
const { count, double } = storeToRefs(store);
store.increment();
```
