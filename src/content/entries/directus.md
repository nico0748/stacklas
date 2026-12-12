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
  ja: 既存のSQLデータベース（PostgreSQL・MySQL・SQLiteなど）にかぶせて、管理画面とREST/GraphQL APIを即座に提供するデータプラットフォーム兼ヘッドレスCMS。v10からBusiness Source License（BSL 1.1）で、総収益・資金調達額が500万ドル以上の組織の本番利用は有償ライセンスが必要。
  en: The flexible backend for all your projects. Turn your DB into a headless CMS, admin panels, or apps.
links:
  website: https://directus.io/
  repo: https://github.com/directus/directus
  docs: https://directus.io/docs
sources:
  github: directus/directus
  npm: directus
license: BSL-1.1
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
