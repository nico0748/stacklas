---
name:
  en: AG Grid
aliases:
  - ag-grid
  - ag-grid-community
  - ag-grid-react
  - ag-grid-enterprise
category:
  main: web
  sub: ui
tags:
  - oss
  - library
  - paid
summary:
  ja: 大量データを扱う業務アプリ向けの高機能データグリッド。ソート・フィルター・編集・仮想スクロールなどを備え、React・Angular・Vue・素のJavaScriptで使える。Community版はMITで、行グループ化・ピボット・Excel出力などはEnterprise版（商用ライセンス）の機能。
  en: The best JavaScript Data Table for building enterprise applications.
useCases:
  - 大量データの表を業務アプリに表示したいとき
  - Excel のように表の中で編集やフィルターをしたいとき
  - ピボットや行グループ化が必要な分析画面を作りたいとき
links:
  website: https://www.ag-grid.com/
  repo: https://github.com/ag-grid/ag-grid
  docs: https://www.ag-grid.com/react-data-grid/getting-started/
sources:
  github: ag-grid/ag-grid
  npm: ag-grid-community
platforms:
  - web
languages:
  - typescript
relations:
  pairs:
    - react
    - angular
    - vue
---

### インストール（React）

```sh
npm install ag-grid-react
```

### 表を表示

使うモジュールを登録してから描画する

```tsx
import { useState } from 'react';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';

ModuleRegistry.registerModules([AllCommunityModule]);

export function Grid() {
  const [rowData] = useState([{ make: 'Tesla', model: 'Model Y', price: 64950 }]);
  const [colDefs] = useState([{ field: 'make' }, { field: 'model' }, { field: 'price', filter: true }]);
  return (
    <div style={{ height: 500 }}>
      <AgGridReact rowData={rowData} columnDefs={colDefs} pagination />
    </div>
  );
}
```
