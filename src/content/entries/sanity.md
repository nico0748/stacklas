---
name:
  en: Sanity
aliases:
  - sanity.io
  - Sanity Studio
  - GROQ
category:
  main: web
  sub: backend
tags:
  - oss
  - saas
  - freemium
  - cli
icon: devicon:sanity/sanity-original.svg
summary:
  ja: コンテンツをホスティング型のContent Lakeに保存し、Reactで自由にカスタマイズできる編集画面（Sanity Studio、MIT）を組み合わせるヘッドレスCMS。独自クエリ言語GROQやGraphQLで取得でき、リアルタイム共同編集に対応する。データ保存部分はSaaS（無料枠あり）。
  en: The Content Operating System.
useCases:
  - 編集画面を React で自社の運用に合わせて作り込みたいとき
  - 複数人でコンテンツをリアルタイムに共同編集したいとき
  - GROQ で必要なフィールドだけを絞ってコンテンツを取得したいとき
links:
  website: https://www.sanity.io/
  repo: https://github.com/sanity-io/sanity
  docs: https://www.sanity.io/docs
sources:
  github: sanity-io/sanity
  npm: sanity
platforms:
  - web
languages:
  - typescript
relations:
  alternatives:
    - contentful
  pairs:
    - nextjs
---

### Studio を作成・起動

```sh
npm create sanity@latest
npx sanity dev
npx sanity deploy
```

### スキーマ定義

```ts
import { defineField, defineType } from 'sanity';

export const post = defineType({
  name: 'post',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string' }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' } }),
  ],
});
```

### GROQ で取得

```ts
import { createClient } from '@sanity/client';

const client = createClient({ projectId: 'xxxx', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });
const posts = await client.fetch('*[_type == "post"]{title, "slug": slug.current}');
```
