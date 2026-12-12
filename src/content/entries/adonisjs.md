---
name:
  en: AdonisJS
aliases:
  - adonis
  - '@adonisjs/core'
  - node ace
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: devicon:adonisjs/adonisjs-original.svg
summary:
  ja: TypeScript製の「全部入り」Node.jsフレームワーク。ルーティング・ORM（Lucid）・認証・バリデーション・メール・キューなどを公式パッケージで揃え、Laravelに近い開発体験を持つ。2026年2月のv7でNode.js 24以上が必須になり、型生成とスターターキットが強化された。
  en: A fully featured web framework for Node.js.
useCases:
  - Laravel のような全部入りの開発体験を TypeScript で得たいとき
  - ORM や認証を公式パッケージで揃えて Web アプリを作りたいとき
  - ライブラリ選定に時間をかけずに Node.js のバックエンドを始めたいとき
links:
  website: https://adonisjs.com/
  repo: https://github.com/adonisjs/core
  docs: https://docs.adonisjs.com/
sources:
  github: adonisjs/core
  npm: '@adonisjs/core'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - nodejs
    - typescript
  alternatives:
    - nestjs
    - laravel
---

### プロジェクト作成

スターターキット（hypermedia / react / vue / api / api-monorepo）を選んで作成

```sh
npm create adonisjs@latest my-app -- --kit=api
cd my-app
node ace serve --hmr
```

### コード生成（ace）

```sh
node ace make:controller users
node ace make:model Post -m
node ace migration:run
```

### ルート

`start/routes.ts`（v7 はコントローラーの一覧 `#generated/controllers` が自動生成される）

```ts
import router from '@adonisjs/core/services/router';
import { controllers } from '#generated/controllers';

router.get('/', async () => ({ hello: 'world' }));
router.get('users', [controllers.Users, 'index']);
router.get('users/:id', [controllers.Users, 'show']);
```
