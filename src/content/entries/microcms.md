---
name:
  en: microCMS
aliases:
  - microcms
  - microcms-js-sdk
category:
  main: web
  sub: backend
tags:
  - saas
  - freemium
  - paid
summary:
  ja: 日本製のSaaS型ヘッドレスCMS。管理画面・ドキュメント・サポートが日本語で完結し、APIスキーマを画面で定義するとREST APIで配信できる。国内のコーポレートサイトやメディアで採用が多い。無料のHobbyプランと有料プランがある。
  en: A Japanese headless CMS (SaaS) for delivering content via API.
useCases:
  - 日本語の管理画面でクライアントにサイト更新を任せたいとき
  - コーポレートサイトのお知らせやブログを API で配信したいとき
  - サーバーを持たずに Next.js などから記事データを取得したいとき
links:
  website: https://microcms.io/
  docs: https://document.microcms.io/
license: Proprietary
platforms:
  - web
languages:
  - typescript
  - javascript
relations:
  alternatives:
    - contentful
  pairs:
    - nextjs
    - nuxt
    - astro
---

### SDK

```sh
npm install microcms-js-sdk
```

```ts
import { createClient } from 'microcms-js-sdk';

const client = createClient({
  serviceDomain: 'your-service', // your-service.microcms.io の部分
  apiKey: process.env.MICROCMS_API_KEY!,
});

const blogs = await client.getList({ endpoint: 'blogs', queries: { limit: 10, orders: '-publishedAt' } });
const post = await client.getListDetail({ endpoint: 'blogs', contentId: 'abc123' });
```

### REST API を直接呼ぶ

```sh
curl -H "X-MICROCMS-API-KEY: $MICROCMS_API_KEY" \
  "https://your-service.microcms.io/api/v1/blogs?limit=10"
```
