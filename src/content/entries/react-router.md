---
name:
  en: React Router
aliases:
  - react-router
  - react-router-dom
  - Remix v2
  - create-react-router
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
  - library
icon: devicon:reactrouter/reactrouter-original.svg
summary:
  ja: React定番のルーター。v7でRemix v2の機能（loader/action・SSR・Viteプラグイン）を統合し、ライブラリとしても「Framework Mode」のフルスタックフレームワークとしても使える（2026年時点の最新はv8）。Remix v2からの移行先はこちら。
  en: A multi-strategy router for React, usable as a library or a framework.
useCases:
  - React の SPA に画面遷移を付けたいとき
  - loader と action でデータ取得込みのルーティングを書きたいとき
  - Remix v2 のアプリを移行したいとき
links:
  website: https://reactrouter.com/
  repo: https://github.com/remix-run/react-router
  docs: https://reactrouter.com/start/modes
sources:
  github: remix-run/react-router
  npm: react-router
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  depends:
    - react
  alternatives:
    - nextjs
  pairs:
    - vite
---

### Framework Mode で作成

テンプレートから作成して開発サーバーを起動

```sh
npx create-react-router@latest my-app
cd my-app
npm run dev
```

`app/routes.ts` でルートを定義

```ts
import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('routes/home.tsx'),
  route('posts/:id', 'routes/post.tsx'),
] satisfies RouteConfig;
```

### loader でデータ取得

ルートモジュールで loader を export

```tsx
import type { Route } from './+types/post';

export async function loader({ params }: Route.LoaderArgs) {
  return { id: params.id };
}

export default function Post({ loaderData }: Route.ComponentProps) {
  return <h1>{loaderData.id}</h1>;
}
```

### ライブラリとして使う（Data Mode）

既存の React アプリに組み込む

```tsx
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/about', element: <About /> },
]);

<RouterProvider router={router} />;
```
