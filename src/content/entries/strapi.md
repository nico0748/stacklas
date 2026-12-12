---
name:
  en: Strapi
aliases:
  - strapi
  - create-strapi
category:
  main: web
  sub: backend
tags:
  - oss
  - self-hosted
  - cli
icon: si:strapi
summary:
  ja: Node.js製のセルフホスト型ヘッドレスCMS。管理画面でコンテンツ型を定義するとREST/GraphQL APIが自動で作られ、権限管理・多言語・メディア管理を備える。Community EditionはMITだが、SSOなど一部はEnterprise版（有料）の機能。マネージドのStrapi Cloudもある。
  en: The leading open-source headless CMS.
useCases:
  - 自社サーバーでヘッドレス CMS をセルフホストしたいとき
  - 管理画面でコンテンツ型を作るだけで REST/GraphQL API を用意したいとき
  - 多言語サイトのコンテンツを権限付きで管理したいとき
links:
  website: https://strapi.io/
  repo: https://github.com/strapi/strapi
  docs: https://docs.strapi.io/
sources:
  github: strapi/strapi
  npm: '@strapi/strapi'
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
  pairs:
    - postgresql
    - nextjs
---

### プロジェクト作成

```sh
npx create-strapi@latest my-project
cd my-project
npm run develop
```

管理画面は `http://localhost:1337/admin`

### コード生成・ビルド

```sh
npm run strapi generate
npm run build
npm run start
```

### API を呼ぶ

コンテンツ型 `article` の一覧（関連も展開）

```sh
curl "http://localhost:1337/api/articles?populate=*"
```
