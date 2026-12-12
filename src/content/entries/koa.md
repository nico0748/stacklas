---
name:
  en: Koa
aliases:
  - koajs
  - koa.js
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: si:koa
summary:
  ja: Expressの開発チームが作った、async/awaitベースの小さなNode.jsのWebフレームワーク。コアにはルーターすら含まず、ミドルウェアを「玉ねぎ型」に重ねて組み立てる。ルーティングは@koa/routerなど別パッケージで足す。
  en: Expressive middleware for Node.js using ES2017 async functions.
useCases:
  - async/await 前提のミドルウェアで Node.js のサーバーを組みたいとき
  - ルーターなど必要な機能だけを自分で選んで足したいとき
  - Express より薄いコアの上に独自のフレームワークを作りたいとき
links:
  website: https://koajs.com/
  repo: https://github.com/koajs/koa
  docs: https://koajs.com/#introduction
sources:
  github: koajs/koa
  npm: koa
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - express
    - fastify
    - hono
---

### 最小構成

```sh
npm install koa
```

```js
import Koa from 'koa';

const app = new Koa();

app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  ctx.set('X-Response-Time', `${Date.now() - start}ms`);
});

app.use(async (ctx) => {
  ctx.body = { message: 'Hello Koa' };
});

app.listen(3000);
```

### ルーティング

```sh
npm install @koa/router
```

```js
import Router from '@koa/router';

const router = new Router();
router.get('/users/:id', (ctx) => {
  ctx.body = { id: ctx.params.id };
});

app.use(router.routes()).use(router.allowedMethods());
```
