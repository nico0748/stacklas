---
name:
  en: Cloudflare Workers
aliases:
  - Workers
  - wrangler
  - create-cloudflare
category:
  main: infra
  sub: hosting
tags:
  - saas
  - serverless
  - freemium
  - cli
icon: devicon:cloudflareworkers/cloudflareworkers-original.svg
summary:
  ja: Cloudflare の世界中のエッジで JavaScript / TypeScript・WebAssembly を動かすサーバーレス基盤。V8 isolate で動くのでコールドスタートがほぼなく、fetch ハンドラーに Web 標準の Request / Response で書く。KV・D1（SQLite）・R2（オブジェクトストレージ）・Durable Objects・Queues・Workers AI をバインディングで使い、静的アセットの配信もできる。CLI は wrangler で、無料プランは1日10万リクエストまで。
  en: Serverless platform that runs code on Cloudflare's global network.
useCases:
  - コールドスタートを気にせずエッジで軽量なAPIを動かしたいとき
  - D1やKVと組み合わせてサーバーレスなWebアプリを作りたいとき
  - 既存サイトの前段でリクエストやレスポンスを書き換えたいとき
links:
  website: https://workers.cloudflare.com/
  repo: https://github.com/cloudflare/workers-sdk
  docs: https://developers.cloudflare.com/workers/
sources:
  github: cloudflare/workers-sdk
  npm: wrangler
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
  - javascript
relations:
  alternatives:
    - vercel
  pairs:
    - hono
    - drizzle-orm
---

### プロジェクト作成

対話式でテンプレート（Hello World・フレームワーク）を選んで作成

```sh
npm create cloudflare@latest -- my-worker
```

Cloudflare アカウントにログイン

```sh
npx wrangler login
npx wrangler whoami
```

### Worker の書き方

src/index.ts（Env の型は `npx wrangler types` で生成）

```ts
export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    const cached = await env.CACHE.get(url.pathname);
    if (cached) return new Response(cached);
    const { results } = await env.DB.prepare('SELECT * FROM posts LIMIT 10').all();
    return Response.json(results);
  },
} satisfies ExportedHandler<Env>;
```

### 開発・デプロイ

ローカルで起動（バインディングもローカルで模擬される）

```sh
npx wrangler dev
```

本番にデプロイ / ログをリアルタイムで見る

```sh
npx wrangler deploy
npx wrangler tail
```

### 設定とバインディング

wrangler.jsonc

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "my-worker",
  "main": "src/index.ts",
  "compatibility_date": "2026-12-01",
  "compatibility_flags": ["nodejs_compat"],
  "vars": { "APP_ENV": "production" },
  "kv_namespaces": [{ "binding": "CACHE", "id": "<KV_NAMESPACE_ID>" }],
  "d1_databases": [{ "binding": "DB", "database_name": "my-db", "database_id": "<D1_DATABASE_ID>" }],
  "r2_buckets": [{ "binding": "BUCKET", "bucket_name": "my-bucket" }]
}
```

リソースを作成（表示された ID を設定に書く）

```sh
npx wrangler kv namespace create CACHE
npx wrangler d1 create my-db
npx wrangler r2 bucket create my-bucket
```

D1 に SQL を流す（--local / --remote で対象を切り替え）

```sh
npx wrangler d1 execute my-db --remote --file=./schema.sql
```

### シークレット

本番のシークレットを登録（コードからは env.API_KEY で読む）

```sh
npx wrangler secret put API_KEY
npx wrangler secret list
```

ローカル開発用は .dev.vars に書く（Git にはコミットしない）

```sh
echo 'API_KEY=dev-key' >> .dev.vars
```
