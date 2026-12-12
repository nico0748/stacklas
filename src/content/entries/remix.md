---
name:
  en: Remix 3
aliases:
  - remix-run
  - remix.run
  - Remix v3
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
  - cli
icon: devicon:remix/remix-original.svg
summary:
  ja: Web標準のRequest/Responseを土台にしたフルスタックTypeScriptフレームワーク。2026年10月の3.0で、React非依存のUIランタイム・型付きルーター・DB・セッション・認証を remix パッケージ1つにまとめた。Remix v2の機能はReact Router v7以降に統合済み。
  en: The Remix web framework — a full-stack TypeScript framework built on web APIs.
useCases:
  - Web 標準の Request/Response でフルスタックアプリを書きたいとき
  - ルーター・DB・認証を 1 パッケージでまとめて使いたいとき
links:
  website: https://remix.run/
  repo: https://github.com/remix-run/remix
  docs: https://docs.remix.run/
sources:
  github: remix-run/remix
  npm: remix
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - nextjs
    - hono
---

### プロジェクト作成

Node.js 24.3 以上が必要

```sh
npx remix new my-remix-app
cd my-remix-app
npm i
npm run dev
```

既存プロジェクトに追加

```sh
npm i remix
```

### ルーティング

ルートマップを定義し、コントローラーで Response を返す

```ts
import { route } from 'remix/routes';
import { createRouter } from 'remix/router';

let routes = route({ home: '/', blog: { show: '/blog/:slug' } });
let router = createRouter();

router.map(routes, { actions: { home: () => new Response('Home') } });
router.map(routes.blog, {
  actions: { show: ({ params }) => new Response(`Post ${params.slug}`) },
});
```
