---
name:
  en: PrimeVue
aliases:
  - primevue
  - PrimeUI
category:
  main: web
  sub: ui
tags:
  - library
  - freemium
  - paid
icon: si:primevue
summary:
  ja: PrimeTek社のVue向けUIコンポーネント集。データテーブル・チャート・フォームなど90以上の部品とテーマを持つ。2026年7月のv5から開発がPrimeUIに移り、OSSではなく独自のPrimeUI License（個人・小規模組織・非営利は無償のCommunityライセンス、それ以外は開発者単位の有料ライセンス）になった。v4まではMITで、旧リポジトリはセキュリティ修正のみ。
  en: Next-generation UI component suite for Vue.
links:
  website: https://primevue.dev/
sources:
  npm: primevue
license: PrimeUI License（v4 までは MIT）
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - vue
  alternatives:
    - vuetify
    - element-plus
---

### インストール（v4 / MIT 版の例）

```sh
npm install primevue@4 @primeuix/themes
```

```ts
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';

app.use(PrimeVue, { theme: { preset: Aura } });
```

### 使い方

```html
<Button label="Submit" @click="save" />

<DataTable :value="products" paginator :rows="10">
  <Column field="name" header="Name" sortable />
  <Column field="price" header="Price" />
</DataTable>
```
