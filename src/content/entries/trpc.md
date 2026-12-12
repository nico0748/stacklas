---
name:
  en: tRPC
aliases:
  - trpc
  - '@trpc/server'
  - '@trpc/client'
category:
  main: web
  sub: backend
tags:
  - oss
  - library
icon: devicon:trpc/trpc-original.svg
summary:
  ja: スキーマ定義やコード生成なしに、TypeScriptの型推論だけでサーバーとクライアントの間を型安全につなぐAPIライブラリ。手続き（procedure）を定義するとクライアントから関数のように呼べる。Next.jsやTanStack Queryとの統合が公式に用意されている。
  en: End-to-end typesafe APIs made easy.
useCases:
  - TypeScript のフロントとバックエンドで API の型を共有したいとき
  - スキーマ定義やコード生成なしで型安全な API を作りたいとき
  - Next.js のモノレポ内で API を関数のように呼びたいとき
links:
  website: https://trpc.io/
  repo: https://github.com/trpc/trpc
  docs: https://trpc.io/docs
sources:
  github: trpc/trpc
  npm: '@trpc/server'
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
relations:
  depends:
    - typescript
  pairs:
    - nextjs
    - tanstack-query
---

### インストール

```sh
npm install @trpc/server @trpc/client zod
```

### ルーター（サーバー）

```ts
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import { z } from 'zod';

const t = initTRPC.create();

export const appRouter = t.router({
  greet: t.procedure
    .input(z.object({ name: z.string() }))
    .query(({ input }) => `Hello ${input.name}`),
});
export type AppRouter = typeof appRouter;

createHTTPServer({ router: appRouter }).listen(3000);
```

### クライアント

```ts
import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from './server';

const trpc = createTRPCClient<AppRouter>({
  links: [httpBatchLink({ url: 'http://localhost:3000' })],
});
const msg = await trpc.greet.query({ name: 'Alice' });
```
