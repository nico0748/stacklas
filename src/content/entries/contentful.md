---
name:
  en: Contentful
aliases:
  - contentful
  - contentful-cli
category:
  main: web
  sub: backend
tags:
  - saas
  - freemium
  - paid
icon: si:contentful
summary:
  ja: SaaS型ヘッドレスCMSの代表格。コンテンツモデルを定義し、配信用（CDA）・管理用（CMA）・GraphQLのAPIで任意のフロントエンドへ届ける。大企業での導入が多く、多言語・ワークフロー・Webhookを備える。無料枠のあるプランと有料プランがある。
  en: The content platform that powers digital experiences.
useCases:
  - 大規模なサイトのコンテンツを SaaS のヘッドレス CMS で管理したいとき
  - 多言語のコンテンツを承認ワークフロー付きで運用したいとき
  - Web とアプリなど複数のフロントエンドへ同じコンテンツを配信したいとき
links:
  website: https://www.contentful.com/
  docs: https://www.contentful.com/developers/docs/
license: Proprietary
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  alternatives:
    - strapi
---

### SDK で取得

```sh
npm install contentful
```

```js
import { createClient } from 'contentful';

const client = createClient({
  space: process.env.CONTENTFUL_SPACE_ID,
  accessToken: process.env.CONTENTFUL_DELIVERY_TOKEN,
});

const entries = await client.getEntries({ content_type: 'blogPost', limit: 10 });
```

### CLI

```sh
npm install -g contentful-cli
contentful login
contentful space export --space-id <SPACE_ID>
```
