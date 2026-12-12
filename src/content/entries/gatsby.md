---
name:
  en: Gatsby
aliases:
  - gatsbyjs
  - gatsby-cli
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
  - cli
icon: devicon:gatsby/gatsby-original.svg
summary:
  ja: React製の静的サイトジェネレーター。GraphQLのデータ層で各種CMS・Markdownなどからページを生成する。2023年にNetlifyが買収して以降は新機能開発がほぼ止まり、セキュリティ修正・依存更新中心の保守状態。既存サイトでは今も多く使われるが、新規ではAstroやNext.jsが選ばれることが多い。
  en: React-based framework for building static websites.
useCases:
  - 既存の Gatsby 製サイトを保守したいとき
  - Gatsby から Astro や Next.js への移行を検討したいとき
links:
  website: https://www.gatsbyjs.com/
  repo: https://github.com/gatsbyjs/gatsby
  docs: https://www.gatsbyjs.com/docs/
sources:
  github: gatsbyjs/gatsby
  npm: gatsby
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  depends:
    - react
  alternatives:
    - astro
    - nextjs
---

### プロジェクト作成

```sh
npm init gatsby
cd my-gatsby-site
npm run develop
```

### CLI

開発サーバー / 本番ビルド / ビルド結果の確認

```sh
npx gatsby develop
npx gatsby build
npx gatsby serve
```

キャッシュを消す（ビルドがおかしいとき）

```sh
npx gatsby clean
```
