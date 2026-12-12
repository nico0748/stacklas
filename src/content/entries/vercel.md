---
name:
  en: Vercel
aliases:
  - Vercel CLI
  - ZEIT Now
category:
  main: infra
  sub: hosting
tags:
  - saas
  - serverless
  - freemium
  - cli
icon: devicon:vercel/vercel-original.svg
summary:
  ja: Next.js の開発元によるフロントエンド・フルスタック向けのホスティング。Git リポジトリを連携すると push ごとにビルドしてプレビュー URL を発行し、本番ブランチへのマージで本番に反映される。Next.js・Astro・SvelteKit・Nuxt などをほぼ設定なしで認識し、静的ファイルは CDN から、サーバー処理は Vercel Functions で動かす。無料の Hobby プランは非商用向け。このサイトも Vercel にデプロイしている。
  en: Frontend cloud for deploying web apps with Git-based preview deployments.
useCases:
  - Next.jsアプリを設定ほぼなしでデプロイしたいとき
  - プルリクエストごとにプレビューURLを発行して確認したいとき
  - 個人の非商用サイトを無料でホスティングしたいとき
links:
  website: https://vercel.com/
  repo: https://github.com/vercel/vercel
  docs: https://vercel.com/docs
sources:
  github: vercel/vercel
  npm: vercel
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
relations:
  pairs:
    - nextjs
    - vercel-ai-sdk
    - turborepo
    - astro
---

### セットアップ

CLI を入れてログインし、ディレクトリをプロジェクトに紐づける

```sh
npm i -g vercel
vercel login
vercel link
```

### 開発・デプロイ

Vercel の環境（Functions・環境変数・vercel.json）を再現してローカル起動

```sh
vercel dev
```

プレビューデプロイ（URL が発行される）/ 本番デプロイ

```sh
vercel
vercel deploy --prod
```

デプロイ一覧、過去のデプロイへのロールバック

```sh
vercel list
vercel rollback <deployment-url>
```

### 環境変数

ダッシュボードの環境変数を .env.local に取り込む

```sh
vercel env pull .env.local
```

追加・一覧（Production / Preview / Development ごとに持つ）

```sh
vercel env add DATABASE_URL --environment production
vercel env list
```

Vercel の環境変数を読み込んでコマンドを実行

```sh
vercel env run -- npm run db:migrate
```

### Functions

api/hello.ts（フレームワークなしでも Web 標準の Request / Response で書ける）

```ts
export function GET(request: Request) {
  const name = new URL(request.url).searchParams.get('name') ?? 'world';
  return Response.json({ message: `hello ${name}` });
}
```

### vercel.json

リダイレクト・ヘッダー・Cron ジョブ（Cron は本番デプロイでのみ動く）

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "redirects": [{ "source": "/old", "destination": "/new", "permanent": true }],
  "headers": [{ "source": "/(.*)", "headers": [{ "key": "X-Frame-Options", "value": "DENY" }] }],
  "crons": [{ "path": "/api/cleanup", "schedule": "0 18 * * *" }]
}
```
