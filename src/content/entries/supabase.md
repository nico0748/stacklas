---
name:
  en: Supabase
aliases:
  - supabase-js
  - supabase cli
category:
  main: web
  sub: backend
tags:
  - oss
  - saas
  - freemium
  - self-hosted
  - cli
icon: devicon:supabase/supabase-original.svg
summary:
  ja: PostgreSQLを中心にしたオープンソースのBaaS。DB・自動生成API・認証・ストレージ・リアルタイム購読・Edge Functions・pgvectorによるベクトル検索をまとめて提供する。Firebaseの代替として使われ、マネージド版（無料枠あり）とセルフホストを選べる。
  en: The Postgres development platform.
useCases:
  - PostgreSQL ベースで認証付きのバックエンドを素早く用意したいとき
  - Firebase の代わりに SQL で扱える BaaS を使いたいとき
  - pgvector でアプリにベクトル検索を組み込みたいとき
links:
  website: https://supabase.com/
  repo: https://github.com/supabase/supabase
  docs: https://supabase.com/docs
sources:
  github: supabase/supabase
  npm: supabase
  versionFrom: github
platforms:
  - web
  - linux
  - macos
  - windows
languages:
  - typescript
  - sql
relations:
  depends:
    - postgresql
  alternatives:
    - firebase
  pairs:
    - pgvector
    - nextjs
---

### ローカル開発（CLI、Docker が必要）

```sh
npx supabase init
npx supabase start
npx supabase migration new create_todos
npx supabase db reset
```

本番プロジェクトにリンクしてマイグレーションを反映

```sh
npx supabase login
npx supabase link --project-ref <PROJECT_REF>
npx supabase db push
```

### JavaScript SDK

```js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const { data, error } = await supabase.from('todos').select('*').eq('done', false);
await supabase.auth.signInWithPassword({ email, password });
```
