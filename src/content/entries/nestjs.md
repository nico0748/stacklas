---
name:
  en: NestJS
aliases:
  - nest
  - '@nestjs/core'
  - '@nestjs/cli'
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: devicon:nestjs/nestjs-original.svg
summary:
  ja: TypeScriptでサーバーサイドアプリを構築するNode.jsフレームワーク。Angular風のモジュール・DI・デコレーターで構成し、HTTP層はExpress（既定）かFastifyを選べる。GraphQL・WebSocket・マイクロサービスも公式モジュールで扱える。
  en: A progressive Node.js framework for building efficient and scalable server-side applications.
useCases:
  - TypeScript で DI とモジュール構成の大規模なバックエンドを作りたいとき
  - Angular に慣れたチームでサーバーサイドも同じ設計で書きたいとき
  - GraphQL や WebSocket を公式モジュールで同じアプリに載せたいとき
links:
  website: https://nestjs.com/
  repo: https://github.com/nestjs/nest
  docs: https://docs.nestjs.com/
sources:
  github: nestjs/nest
  npm: '@nestjs/core'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - nodejs
    - typescript
  pairs:
    - express
    - fastify
    - prisma
---

### プロジェクト作成

CLI をインストールして新規作成

```sh
npm install -g @nestjs/cli
nest new my-api
cd my-api
```

ホットリロード付きで起動

```sh
npm run start:dev
```

### コード生成

CRUD 一式（module / controller / service / DTO）を生成

```sh
nest generate resource users
```

個別に生成

```sh
nest g module cats
nest g controller cats
nest g service cats
```

### コントローラー

デコレーターでルーティング

```ts
import { Controller, Get, Param } from '@nestjs/common';

@Controller('cats')
export class CatsController {
  @Get(':id')
  findOne(@Param('id') id: string) {
    return { id };
  }
}
```
