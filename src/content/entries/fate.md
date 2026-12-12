---
name:
  en: fate
aliases:
  - react-fate
  - '@nkzw/fate'
  - vue-fate
category:
  main: web
  sub: api
tags:
  - oss
  - library
summary:
  ja: RelayとGraphQLの考え方（コンポーネントごとのデータ宣言、正規化キャッシュ、データマスキング）を、GraphQLなしの素のTypeScriptで使えるようにしたWeb向けデータクライアント。コンポーネントの横に「ビュー」で必要なフィールドを書くと、画面単位で1リクエストにまとめて取得し、Suspenseやアクション・楽観的更新とも連携する。2025年12月にChristoph Nakazawa（Nakazawa Tech）が公開し、tRPC・独自のHTTPプロトコル・GraphQLのサーバー、PrismaやDrizzleと組み合わせて使う（React版とVue版がある）。
  en: A modern data client for the web, inspired by Relay and GraphQL.
useCases:
  - GraphQL を導入せずに Relay のようなデータ取得の仕組みを使いたいとき
  - コンポーネントごとに必要なフィールドを宣言して1リクエストにまとめたいとき
  - tRPC のサーバーと正規化キャッシュ付きのクライアントを組み合わせたいとき
links:
  website: https://fate.technology/
  repo: https://github.com/nkzw-tech/fate
  docs: https://fate.technology/guide/getting-started
sources:
  github: nkzw-tech/fate
  npm: react-fate
platforms:
  - web
languages:
  - typescript
relations:
  alternatives:
    - tanstack-query
    - swr
  pairs:
    - react
    - trpc
    - prisma
    - drizzle-orm
    - graphql
---

### インストール

React 版は React 19.2 以上が必要。サーバーが別パッケージなら、そちらに `@nkzw/fate` を入れる

```sh
npm add react-fate
npm add @nkzw/fate
```

テンプレートから作る（Vite+ の `vp` を使う。バックエンドは tRPC + Prisma / Drizzle、GraphQL などから選べる）

```sh
vp create fate
```

### ビューを定義して使う（useView）

コンポーネントが使うフィールドだけを `true` で選ぶ。選んでいないフィールドは見えず、変わっても再描画されない

```tsx
import type { Post } from '@your-org/server/views';
import { useView, view, ViewRef } from 'react-fate';
import { UserView } from './UserCard.tsx';

export const PostView = view<Post>()({
  author: UserView,
  content: true,
  id: true,
  title: true,
});

export const PostCard = ({ post: postRef }: { post: ViewRef<'Post'> }) => {
  const post = useView(PostView, postRef);
  return <h2>{post.title}</h2>;
};
```

### 画面のルートで取得する（useRequest）

子のビューが合成され、1 回のリクエストで取得される。読み込み中は Suspense、失敗は Error Boundary で受ける

```tsx
import { useRequest } from 'react-fate';

export function App() {
  const { posts } = useRequest({ posts: { list: PostView } });
  return posts.map((post) => <PostCard key={post.id} post={post} />);
}
```

ID 指定やルートクエリも同じ形で書ける

```tsx
const { post, viewer } = useRequest({
  post: { id: '12', view: PostView },
  viewer: { view: UserView },
});
```

### クライアントを作る（tRPC）

tRPC の `httpBatchLink` を渡し、`FateClient` でアプリを包む

```tsx
import { httpBatchLink } from '@trpc/client';
import { useMemo } from 'react';
import { FateClient } from 'react-fate';
import { createFateClient } from 'react-fate/client';

export function Root() {
  const fate = useMemo(
    () => createFateClient({ links: [httpBatchLink({ url: '/trpc' })] }),
    [],
  );
  return <FateClient client={fate}><App /></FateClient>;
}
```

### Vite プラグイン

サーバーのモジュールから型付きクライアントと `fate.actions` を生成する

```ts
import { fate } from 'react-fate/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [fate({ module: '@your-org/server/trpc/router.ts' })],
});
```

### 更新（アクションと楽観的更新）

ミューテーション用フックは無く、React の `useActionState` で `fate.actions` を使う。失敗すると自動で元に戻る

```tsx
import { useActionState } from 'react';
import { useFateClient } from 'react-fate';

const LikeButton = ({ post }: { post: { id: string; likes: number } }) => {
  const fate = useFateClient();
  const [result, like] = useActionState(fate.actions.post.like, null);

  return (
    <Button
      action={() =>
        like({
          input: { id: post.id },
          optimistic: (current) =>
            current.likes === undefined ? undefined : { likes: current.likes + 1 },
        })
      }
    >
      {result?.error ? 'Oops!' : 'Like'}
    </Button>
  );
};
```

アクションの外では `fate.mutations` を await で呼ぶ

```tsx
await fate.mutations.comment.add({ input: { content, postId: post.id } });
```

### ページネーション（useListView）

カーソル方式のリスト。`loadNext` が `null` なら続きは無い

```tsx
import { useListView, useView, view } from 'react-fate';

const CommentConnectionView = { args: { first: 10 }, items: { node: CommentView } };
const PostView = view<Post>()({ comments: CommentConnectionView });

const post = useView(PostView, postRef);
const [comments, loadNext] = useListView(CommentConnectionView, post.comments);
```

### サーバー: データビュー

クライアントが選択できるフィールドをサーバー側で制限する（パスワードなどを隠せる）

```ts
import { dataView, list, type Entity } from '@nkzw/fate/server';

export const userDataView = dataView<UserRow>('User')({ id: true, name: true });

export const postDataView = dataView<PostRow>('Post')({
  author: userDataView,
  id: true,
  title: true,
});

export const Root = {
  posts: list(postDataView, { orderBy: { createdAt: 'desc', id: 'desc' } }),
};

export type User = Entity<typeof userDataView, 'User'>;
```

### サーバー: tRPC に組み込む

既存の tRPC ルーターに `byId` / `list` 手続きを足すだけで段階的に導入できる

```ts
import { createPrismaFate } from '@nkzw/fate/server/prisma';
import { initTRPC } from '@trpc/server';

const t = initTRPC.context<AppContext>().create();
export const procedure = t.procedure;
export const fate = createPrismaFate<AppContext, typeof procedure>({ procedure, views: Root });

export const postRouter = t.router({ ...fate.procedures(postDataView) });
```
