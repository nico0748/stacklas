---
name:
  en: TanStack Table
aliases:
  - React Table
  - react-table
  - '@tanstack/react-table'
  - '@tanstack/table-core'
category:
  main: web
  sub: ui
tags:
  - oss
  - library
summary:
  ja: 見た目を持たない「ヘッドレス」なテーブル／データグリッドのロジックライブラリ（旧React Table）。ソート・フィルター・ページング等の状態だけを提供し、マークアップは自分で書く。React・Vue・Solid等に対応。v9からtableFeaturesで機能を宣言する方式。
  en: Headless UI for building powerful tables and datagrids.
useCases:
  - マークアップを自分で書きながらソートやフィルター付きの表を作りたいとき
  - デザインシステムに合わせた見た目の表を作りたいとき
  - Vue や Solid でも同じ方法で表のロジックを扱いたいとき
links:
  website: https://tanstack.com/table
  repo: https://github.com/TanStack/table
sources:
  github: TanStack/table
  npm: '@tanstack/react-table'
platforms:
  - web
languages:
  - typescript
relations:
  pairs:
    - react
    - vue
    - tanstack-query
  alternatives:
    - ag-grid
---

### インストール

```sh
npm install @tanstack/react-table
```

### テーブルを作る（v9）

```tsx
import { tableFeatures, useTable } from '@tanstack/react-table';
import type { ColumnDef } from '@tanstack/react-table';

type Person = { firstName: string; age: number };

const features = tableFeatures({});
const columns: Array<ColumnDef<typeof features, Person>> = [
  { accessorKey: 'firstName', header: 'First Name' },
  { accessorKey: 'age', header: 'Age' },
];

export function PersonTable({ data }: { data: Person[] }) {
  const table = useTable({ features, columns, data });
  return (
    <table>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getAllCells().map((cell) => (
              <td key={cell.id}><table.FlexRender cell={cell} /></td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```
