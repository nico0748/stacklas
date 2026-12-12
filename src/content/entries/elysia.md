---
name:
  en: Elysia
aliases:
  - elysiajs
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
summary:
  ja: Bun向けに最適化されたTypeScriptのWebフレームワーク。スキーマ（t.Object）から入力検証・型推論・OpenAPIを一括で得られ、Edenでサーバーの型をそのままクライアントに共有できる。Web標準APIベースでNode.jsなど他ランタイムにも対応する。
  en: Ergonomic framework for humans.
useCases:
  - Bun で型安全な Web API を作りたいとき
  - スキーマから入力検証と OpenAPI を同時に得たいとき
  - Eden でサーバーの型をフロントエンドと共有したいとき
links:
  website: https://elysiajs.com/
  repo: https://github.com/elysiajs/elysia
  docs: https://elysiajs.com/at-glance.html
sources:
  github: elysiajs/elysia
  npm: elysia
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - hono
    - express
  pairs:
    - bun
---

### プロジェクト作成

```sh
bun create elysia app
cd app
bun dev
```

### ルートと検証

```ts
import { Elysia, t } from 'elysia';

const app = new Elysia()
  .get('/', () => 'Hello Elysia')
  .post('/users', ({ body }) => ({ id: 1, ...body }), {
    body: t.Object({ name: t.String() }),
  })
  .listen(3000);

export type App = typeof app;
```

### 型安全なクライアント（Eden）

```ts
import { treaty } from '@elysiajs/eden';
import type { App } from './server';

const api = treaty<App>('localhost:3000');
const { data } = await api.users.post({ name: 'Alice' });
```
