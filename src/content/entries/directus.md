---
name:
  en: Directus
aliases:
  - directus
  - '@directus/sdk'
category:
  main: web
  sub: backend
tags:
  - self-hosted
  - saas
icon: si:directus
summary:
  ja: 既存のSQLデータベース（PostgreSQL・MySQL・SQLiteなど）にかぶせて、管理画面とREST/GraphQL APIを提供するデータプラットフォーム兼ヘッドレスCMS。v12（2026年6月）から独自のMSCL-1.0-GPLライセンスで、Directus自体を競合サービスとして提供するのは禁止（各版は4年後にGPL-3.0になる。v10〜v11はBSL 1.1）。
  en: The flexible backend for all your projects. Turn your DB into a headless CMS, admin panels, or apps.
useCases:
  - 既存の SQL データベースに管理画面と API を後付けしたいとき
  - 非エンジニアがデータを編集できる管理画面を用意したいとき
  - DB のテーブルをそのままヘッドレス CMS として使いたいとき
links:
  website: https://directus.io/
  repo: https://github.com/directus/directus
  docs: https://directus.io/docs
sources:
  github: directus/directus
  npm: directus
license: MSCL-1.0-GPL
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - strapi
  pairs:
    - postgresql
    - mysql
    - sqlite
---

### Docker で起動

管理画面は `http://localhost:8055`

```sh
docker run -p 8055:8055 \
  -e SECRET=replace-with-random-value \
  -e ADMIN_EMAIL=admin@example.com \
  -e ADMIN_PASSWORD=change-me \
  directus/directus
```

### API

```sh
curl -H "Authorization: Bearer $TOKEN" "http://localhost:8055/items/articles?limit=10"
```

### SDK

```ts
import { createDirectus, rest, readItems } from '@directus/sdk';

const client = createDirectus('http://localhost:8055').with(rest());
const articles = await client.request(readItems('articles', { limit: 10 }));
```
