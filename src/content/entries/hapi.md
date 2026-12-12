---
name:
  en: hapi
aliases:
  - hapijs
  - '@hapi/hapi'
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
summary:
  ja: Walmartで生まれた、設定中心のNode.jsのWebフレームワーク。ルート定義にバリデーション（joi）・認証・キャッシュを宣言的に書け、プラグインで機能を分割できる。依存パッケージをhapi組織内のものに限る方針で、サプライチェーンの安全性を重視している。
  en: The simple, secure framework developers trust.
links:
  website: https://hapi.dev/
  repo: https://github.com/hapijs/hapi
  docs: https://hapi.dev/tutorials/
sources:
  github: hapijs/hapi
  npm: '@hapi/hapi'
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  depends:
    - nodejs
  alternatives:
    - express
    - fastify
---

### 最小構成

```sh
npm install @hapi/hapi
```

```js
import Hapi from '@hapi/hapi';

const server = Hapi.server({ port: 3000, host: 'localhost' });

server.route({
  method: 'GET',
  path: '/users/{id}',
  handler: (request, h) => ({ id: request.params.id }),
});

await server.start();
console.log('Server running on', server.info.uri);
```

### 入力検証（joi）

```js
import Joi from 'joi';

server.route({
  method: 'POST',
  path: '/users',
  options: { validate: { payload: Joi.object({ name: Joi.string().required() }) } },
  handler: (request) => request.payload,
});
```
