---
name:
  en: Fastify
aliases:
  - fastify
  - fastify-cli
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: devicon:fastify/fastify-original.svg
summary:
  ja: 低オーバーヘッドを重視したNode.jsのWebフレームワーク。JSON Schemaによる入力検証とシリアライズの高速化、プラグインによるカプセル化が特徴。OpenJS Foundation傘下。
  en: Fast and low overhead web framework, for Node.js.
useCases:
  - Express より低いオーバーヘッドで Node.js の API を作りたいとき
  - JSON Schema で入力検証とレスポンスの高速化を両立したいとき
  - プラグイン単位で機能を分離して大きな API を構成したいとき
links:
  website: https://fastify.dev/
  repo: https://github.com/fastify/fastify
  docs: https://fastify.dev/docs/latest/
sources:
  github: fastify/fastify
  npm: fastify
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
    - hono
---

### 最小構成

インストール

```sh
npm install fastify
```

サーバーを起動

```js
import Fastify from 'fastify';

const app = Fastify({ logger: true });

app.get('/', async () => ({ hello: 'world' }));

await app.listen({ port: 3000 });
```

### スキーマで検証

body を JSON Schema で検証（不正なら 400）

```js
app.post('/users', {
  schema: {
    body: {
      type: 'object',
      required: ['name'],
      properties: { name: { type: 'string' } },
    },
  },
}, async (req) => ({ created: req.body.name }));
```

### プラグイン

機能をプラグインとして登録

```js
app.register(async (instance) => {
  instance.get('/health', async () => ({ ok: true }));
}, { prefix: '/api' });
```
