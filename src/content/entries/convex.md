---
name:
  en: Convex
aliases:
  - convex
  - convex-backend
category:
  main: web
  sub: backend
tags:
  - saas
  - freemium
  - self-hosted
  - cli
icon: si:convex
summary:
  ja: TypeScriptでクエリ・ミューテーション関数を書くリアクティブなバックエンド（DB・サーバー関数・ファイル保存・スケジューラー）。クエリ結果はクライアントへ自動でリアルタイム反映される。マネージド版のほかバックエンドをセルフホストでき、ライセンスは2年後にApache-2.0へ移行するFSL-1.1。
  en: The open-source reactive database for app developers.
useCases:
  - DB の変更をクライアントへ自動でリアルタイム反映させたいとき
  - バックエンドの関数とクエリを TypeScript だけで書きたいとき
  - スケジュール実行やファイル保存込みのバックエンドを手早く用意したいとき
links:
  website: https://www.convex.dev/
  repo: https://github.com/convex/convex-backend
  docs: https://docs.convex.dev/
sources:
  github: convex/convex-backend
  npm: convex
  versionFrom: none
platforms:
  - web
languages:
  - typescript
  - rust
relations:
  alternatives:
    - supabase
    - firebase
  pairs:
    - react
---

### プロジェクト作成・開発

```sh
npm create convex@latest
npx convex dev
```

本番へデプロイ

```sh
npx convex deploy
```

### 関数を定義（convex/tasks.ts）

```ts
import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const list = query({
  args: {},
  handler: async (ctx) => await ctx.db.query('tasks').collect(),
});

export const add = mutation({
  args: { text: v.string() },
  handler: async (ctx, { text }) => await ctx.db.insert('tasks', { text }),
});
```

### React から使う

```tsx
import { useQuery, useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';

const tasks = useQuery(api.tasks.list);
const add = useMutation(api.tasks.add);
```
