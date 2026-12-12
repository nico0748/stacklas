---
name:
  en: Next.js
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
icon: devicon:nextjs/nextjs-original.svg
summary:
  ja: Reactベースのフルスタックフレームワーク。SSR・SSG・App Router・Server Componentsなどを備える。
  en: Full-stack React framework.
useCases:
  - React で SSR や SSG を使ったサイトを作りたいとき
  - フロントエンドと API を 1 つのプロジェクトで書きたいとき
  - Server Components でクライアントの JavaScript を減らしたいとき
links:
  website: https://nextjs.org/
  repo: https://github.com/vercel/next.js
  docs: https://nextjs.org/docs
sources:
  github: vercel/next.js
  npm: next
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  depends:
    - react
  alternatives:
    - nuxt
---

### よく使うコマンド

新規プロジェクトを作成

```sh
npx create-next-app@latest
```

開発サーバー

```sh
npm run dev
```

本番ビルドと起動

```sh
npm run build && npm start
```
