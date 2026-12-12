---
name:
  en: TanStack Query
aliases:
  - React Query
  - react-query
  - '@tanstack/react-query'
  - '@tanstack/vue-query'
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:reactquery
summary:
  ja: サーバーから取得したデータのキャッシュ・再取得・同期を担うデータ取得ライブラリ（旧React Query）。ローディング/エラー状態、バックグラウンド更新、ミューテーション後の無効化などを宣言的に書ける。React・Vue・Solid・Svelte・Angular版がある。
  en: Powerful asynchronous state management, server-state utilities and data fetching.
useCases:
  - API データのキャッシュとローディング状態を管理したいとき
  - 更新後に関連データを自動で再取得したいとき
  - React 以外の Vue や Svelte でも同じ方法でデータ取得したいとき
links:
  website: https://tanstack.com/query
  repo: https://github.com/TanStack/query
  docs: https://tanstack.com/query/latest/docs/framework/react/overview
sources:
  github: TanStack/query
  npm: '@tanstack/react-query'
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  pairs:
    - react
    - vue
    - tanstack-start
---

### セットアップ

```sh
npm install @tanstack/react-query
```

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

<QueryClientProvider client={queryClient}><App /></QueryClientProvider>;
```

### 取得（useQuery）

```tsx
import { useQuery } from '@tanstack/react-query';

const { data, isPending, error } = useQuery({
  queryKey: ['todos'],
  queryFn: () => fetch('/api/todos').then((r) => r.json()),
});
```

### 更新（useMutation）

成功したら一覧のキャッシュを無効化して再取得

```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();
const mutation = useMutation({
  mutationFn: (todo) => fetch('/api/todos', { method: 'POST', body: JSON.stringify(todo) }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
});
```
