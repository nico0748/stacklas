---
name:
  en: TanStack Start
aliases:
  - tanstack-start
  - '@tanstack/react-start'
  - '@tanstack/solid-start'
  - TanStack Router
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
summary:
  ja: 型安全なTanStack Routerを土台にしたReact・Solid向けフルスタックフレームワーク。SSR・ストリーミング・サーバー関数（createServerFn）を備え、Vite（またはRsbuild）でビルドして各種ランタイムにデプロイできる。2026年10月に1.0が安定版になった。
  en: Full-stack React and Solid framework powered by TanStack Router.
useCases:
  - 型安全なルーティングで React のフルスタックアプリを作りたいとき
  - Next.js 以外の選択肢で SSR とサーバー関数を使いたいとき
  - Vite ベースで様々なランタイムにデプロイしたいとき
links:
  website: https://tanstack.com/start
  repo: https://github.com/TanStack/router
  docs: https://tanstack.com/start/latest/docs/framework/react/overview
sources:
  github: TanStack/router
  npm: '@tanstack/react-start'
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - react
    - vite
  alternatives:
    - nextjs
    - react-router
---

### プロジェクト作成

TanStack CLI で対話式に作成（パッケージマネージャーや Tailwind CSS などを選ぶ）

```sh
npx @tanstack/cli@latest create
cd my-app
npm run dev
```

### サーバー関数

サーバーでだけ実行される関数をクライアントから呼び出せる

```tsx
import { createServerFn } from '@tanstack/react-start';

export const getTodos = createServerFn({ method: 'GET' }).handler(async () => {
  return db.todo.findMany();
});
```

### ファイルベースのルート

`src/routes/` 配下のファイルがルートになり、loader でデータを取得する

```tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/todos')({
  loader: () => getTodos(),
  component: () => {
    const todos = Route.useLoaderData();
    return <ul>{todos.map((t) => <li key={t.id}>{t.title}</li>)}</ul>;
  },
});
```
