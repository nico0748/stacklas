---
name:
  en: SvelteKit
aliases:
  - svelte-kit
  - '@sveltejs/kit'
  - sv
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
icon: devicon:svelte/svelte-original.svg
summary:
  ja: Svelte公式のアプリケーションフレームワーク（Next.js / NuxtのSvelte版）。ファイルベースルーティング、SSR/SSG、サーバー側のload・form actionsを備え、アダプタで各種環境へデプロイできる。2026年10月の3.0で設定はViteプラグイン側に移った。
  en: Web development, streamlined.
useCases:
  - Svelte で SSR や SSG のサイトを作りたいとき
  - form actions でサーバー側のフォーム処理を書きたいとき
  - アダプタで Vercel や Node.js などにデプロイしたいとき
links:
  website: https://svelte.dev/
  repo: https://github.com/sveltejs/kit
  docs: https://svelte.dev/docs/kit
sources:
  github: sveltejs/kit
  npm: '@sveltejs/kit'
platforms:
  - web
languages:
  - javascript
  - typescript
relations:
  depends:
    - svelte
    - vite
  alternatives:
    - nextjs
    - nuxt
---

### プロジェクト作成

sv CLI で作成して開発サーバーを起動

```sh
npx sv create my-app
cd my-app
npm install
npm run dev
```

アドオン（Tailwind CSS など）を追加

```sh
npx sv add tailwindcss
```

### ルーティングとデータ取得

`src/routes/blog/[slug]/+page.server.ts` でサーバー側の load

```ts
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  return { slug: params.slug };
};
```

`+page.svelte` で受け取る

```svelte
<script lang="ts">
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
</script>

<h1>{data.slug}</h1>
```

### ビルド

本番ビルドとプレビュー

```sh
npm run build
npm run preview
```
