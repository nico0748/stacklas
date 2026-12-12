---
name:
  en: SWR
aliases:
  - swr
  - useSWR
category:
  main: web
  sub: frontend
tags:
  - oss
  - library
icon: si:swr
summary:
  ja: Vercel製のReact向けデータ取得フック。stale-while-revalidate戦略で、キャッシュを即表示しつつ裏で再検証する。フォーカス時・再接続時の自動再取得や重複リクエストの排除を備え、Next.jsと組み合わせて使われることが多い。
  en: React Hooks for data fetching.
useCases:
  - React でキャッシュを即表示しつつ裏でデータを更新したいとき
  - Next.js でクライアント側のデータ取得を簡潔に書きたいとき
  - フォーカス時の自動再取得で表示を最新に保ちたいとき
links:
  website: https://swr.vercel.app/
  repo: https://github.com/vercel/swr
  docs: https://swr.vercel.app/docs/getting-started
sources:
  github: vercel/swr
  npm: swr
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - react
  alternatives:
    - tanstack-query
  pairs:
    - nextjs
---

### インストール

```sh
npm install swr
```

### データ取得

```tsx
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function Profile() {
  const { data, error, isLoading } = useSWR('/api/user', fetcher);
  if (error) return <div>failed to load</div>;
  if (isLoading) return <div>loading...</div>;
  return <div>hello {data.name}!</div>;
}
```

### 更新後に再検証

```tsx
import useSWR, { mutate } from 'swr';

await fetch('/api/user', { method: 'PATCH', body: JSON.stringify({ name }) });
mutate('/api/user');
```
