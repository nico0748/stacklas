---
name:
  en: Payload
aliases:
  - payloadcms
  - Payload CMS
  - create-payload-app
category:
  main: web
  sub: backend
tags:
  - oss
  - self-hosted
  - framework
icon: devicon:payloadcms/payloadcms-original.svg
summary:
  ja: TypeScriptで設定を書くヘッドレスCMS兼アプリフレームワーク。v3からNext.jsアプリ内に直接組み込む形になり、管理画面・REST/GraphQL API・型安全なLocal APIを提供する。DBはPostgreSQL・MongoDB・SQLiteに対応。MITライセンスで、2025年にFigmaが買収した。
  en: The Next.js headless CMS and app framework.
useCases:
  - Next.js アプリの中に管理画面付きの CMS を組み込みたいとき
  - TypeScript のコードでコンテンツの型と API を定義したいとき
  - セルフホストできる MIT の CMS を PostgreSQL で動かしたいとき
links:
  website: https://payloadcms.com/
  repo: https://github.com/payloadcms/payload
  docs: https://payloadcms.com/docs
sources:
  github: payloadcms/payload
  npm: payload
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - nextjs
  alternatives:
    - strapi
  pairs:
    - postgresql
    - mongodb
---

### プロジェクト作成

```sh
npx create-payload-app@latest
```

サンプル一式入りの website テンプレート

```sh
npx create-payload-app@latest -t website
```

### コレクション定義

```ts
import type { CollectionConfig } from 'payload';

export const Posts: CollectionConfig = {
  slug: 'posts',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'content', type: 'richText' },
  ],
};
```

### Local API（サーバーコンポーネントなどから）

```ts
import { getPayload } from 'payload';
import config from '@payload-config';

const payload = await getPayload({ config });
const posts = await payload.find({ collection: 'posts', limit: 10 });
```
