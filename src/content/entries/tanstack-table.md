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
  ja: 見た目を持たない「ヘッドレス」なテーブル／データグリッドのロジックライブラリ（旧React Table）。ソート・フィルター・ページング・選択・グループ化などの状態と計算だけを提供し、マークアップとスタイルは自分で書く。React・Vue・Solid・Svelte・Angularなどに対応。v9から使う機能をtableFeaturesで宣言する方式になった。
  en: Headless UI for building powerful tables and datagrids.
links:
  website: https://tanstack.com/table
  repo: https://github.com/TanStack/table
  docs: https://tanstack.com/table/latest/docs/introduction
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
