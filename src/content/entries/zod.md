---
name:
  en: Zod
aliases:
  - zod/mini
  - Zod Mini
category:
  main: web
  sub: api
tags:
  - oss
  - library
icon: si:zod
summary:
  ja: TypeScriptファーストのスキーマ検証ライブラリ。スキーマを1回書けば実行時の検証と静的な型（z.infer）が両方得られ、APIリクエスト・フォーム入力・環境変数・LLMの出力など外部から来るデータを安全に扱える。tRPC・React Hook Form・AI SDKなど多くのライブラリが入力スキーマとして採用しており、Zod 4ではJSON Schemaへの変換や軽量版のzod/miniも使える。
  en: TypeScript-first schema validation with static type inference.
useCases:
  - API リクエストやフォーム入力を実行時に検証して型も得たいとき
  - 環境変数が正しく設定されているか起動時にチェックしたいとき
  - LLM の出力を決まった形式か検証したいとき
links:
  website: https://zod.dev/
  repo: https://github.com/colinhacks/zod
  docs: https://zod.dev/api
sources:
  github: colinhacks/zod
  npm: zod
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
  - javascript
relations:
  pairs:
    - typescript
    - trpc
    - react-hook-form
    - hono
    - vercel-ai-sdk
---

### インストール

```sh
npm install zod
```

### スキーマ定義と型の導出

スキーマから TypeScript の型を作るので、型と検証ルールを二重に書かなくてよい

```ts
import * as z from 'zod';

const User = z.object({
  name: z.string().min(1),
  email: z.email(),
  age: z.number().int().nonnegative().optional(),
  role: z.enum(['admin', 'member']).default('member'),
});

type User = z.infer<typeof User>;
```

### 検証（parse / safeParse）

`parse` は失敗すると `ZodError` を投げる。`safeParse` は結果オブジェクトを返す

```ts
const user = User.parse(input);

const result = User.safeParse(input);
if (!result.success) {
  console.error(z.prettifyError(result.error));
} else {
  result.data; // User 型
}
```

### 型変換（coerce・transform）

クエリ文字列のような「文字列で届く値」を数値などに変換してから検証する

```ts
const Query = z.object({
  page: z.coerce.number().int().min(1).default(1),
  tags: z.string().transform((s) => s.split(',')),
});

type QueryInput = z.input<typeof Query>; // 変換前
type QueryOutput = z.output<typeof Query>; // 変換後（z.infer と同じ）
```

### 独自ルール（refine）

複数フィールドにまたがるチェックは object に対して書き、`path` でエラーの位置を指定する

```ts
const Signup = z
  .object({ password: z.string().min(8), confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    message: 'パスワードが一致しません',
    path: ['confirm'],
  });
```

### スキーマの組み立て

既存のスキーマから派生させる

```ts
const CreateUser = User.omit({ role: true });
const UpdateUser = User.partial();
const Admin = User.extend({ permissions: z.array(z.string()) });
```

### 環境変数の検証

起動時に不足や型違いを検出する

```ts
const env = z
  .object({
    DATABASE_URL: z.url(),
    PORT: z.coerce.number().default(3000),
  })
  .parse(process.env);
```

### JSON Schema への変換

OpenAPI や LLM の構造化出力にそのまま渡せる

```ts
const jsonSchema = z.toJSONSchema(User);
```

### React Hook Form と組み合わせる

```sh
npm install react-hook-form @hookform/resolvers
```

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

const form = useForm({ resolver: zodResolver(User) });
```

### 軽量版（Zod Mini）

メソッドチェーンの代わりに関数で組み立て、使った分だけバンドルに入る

```ts
import * as z from 'zod/mini';

const Name = z.string().check(z.minLength(1), z.maxLength(50));
const Profile = z.object({ name: Name, bio: z.optional(z.string()) });
```
