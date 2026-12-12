---
name:
  en: PrimeReact
aliases:
  - primereact
category:
  main: web
  sub: ui
tags:
  - library
  - freemium
  - paid
icon: si:primereact
summary:
  ja: PrimeTek社のReact向けUIコンポーネント集。DataTable・チャート・エディタなど業務アプリ向けの部品が多い。2026年7月のv11からPrimeUIの独自ライセンス（個人・小規模組織は無償、それ以外は有料）に変わり、v10まではMIT。
  en: The ultimate collection of design-agnostic, flexible and accessible React UI components.
useCases:
  - React でデータテーブルなど業務向けの部品を多く使いたいとき
  - 既存の PrimeReact v10 以前のアプリを保守したいとき
links:
  website: https://primereact.dev/
sources:
  npm: primereact
license: PrimeUI License（v10 までは MIT）
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
  alternatives:
    - mui
    - ant-design
---

### インストール（v10 / MIT 版の例）

```sh
npm install primereact@10
```

```tsx
import { PrimeReactProvider } from 'primereact/api';
import 'primereact/resources/themes/lara-light-cyan/theme.css';

<PrimeReactProvider><App /></PrimeReactProvider>;
```

### 使い方

```tsx
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

<Button label="Submit" onClick={save} />;
<DataTable value={products} paginator rows={10}>
  <Column field="name" header="Name" sortable />
</DataTable>;
```
