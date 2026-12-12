---
name:
  en: GraphQL
aliases:
  - GraphQL Spec
  - graphql-js
  - GQL
category:
  main: web
  sub: api
tags:
  - oss
  - spec
icon: devicon:graphql/graphql-plain.svg
summary:
  ja: APIのためのクエリ言語と、その実行方法を定めた仕様。サーバーは型付きのスキーマを公開し、クライアントは1つのエンドポイントに必要なフィールドだけを書いたクエリを送るので、取りすぎ・取り足りなさを防ぎ、関連データも1回のリクエストでまとめて取得できる。2015年にFacebookが公開し、現在はLinux Foundation傘下のGraphQL Foundationのもとで仕様が策定されている。
  en: A query language and specification for APIs.
useCases:
  - 画面ごとに必要なフィールドだけを API から取得したいとき
  - 関連データを1回のリクエストでまとめて取りたいとき
  - 型付きのスキーマで API の仕様をクライアントと共有したいとき
links:
  website: https://graphql.org/
  repo: https://github.com/graphql/graphql-spec
  docs: https://spec.graphql.org/
sources:
  github: graphql/graphql-spec
  npm: graphql
  versionFrom: none
platforms:
  - web
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
  - python
  - java
  - go
  - ruby
relations:
  alternatives:
    - trpc
  pairs:
    - apollo-server
---

### スキーマ定義（SDL）

サーバーが公開する型・クエリ・ミューテーションを宣言する。`!` は null にならないことを表す

```graphql
type Query {
  post(id: ID!): Post
  posts(first: Int = 10): [Post!]!
}

type Mutation {
  createPost(input: CreatePostInput!): Post!
}

type Post {
  id: ID!
  title: String!
  author: User!
}

type User {
  id: ID!
  name: String!
}

input CreatePostInput {
  title: String!
  content: String
}
```

### クエリ

必要なフィールドだけを書く。関連する `author` も同じリクエストで取れる

```graphql
query GetPost($id: ID!) {
  post(id: $id) {
    title
    author {
      name
    }
  }
}
```

### フラグメント

コンポーネントごとの取得フィールドを部品化して、クエリに埋め込む

```graphql
fragment PostCard on Post {
  id
  title
}

query Feed {
  posts(first: 20) {
    ...PostCard
  }
}
```

### ミューテーション

更新後に返してほしいフィールドも一緒に指定する

```graphql
mutation CreatePost($input: CreatePostInput!) {
  createPost(input: $input) {
    id
    title
  }
}
```

### サブスクリプション

サーバーからのイベントを受け取る（WebSocket や SSE で配信するのが一般的）

```graphql
subscription OnCommentAdded($postId: ID!) {
  commentAdded(postId: $postId) {
    id
    content
  }
}
```

### HTTP で送る

POST で `query` と `variables` を JSON にして送る

```sh
curl -X POST https://api.example.com/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query":"query($id: ID!) { post(id: $id) { title } }","variables":{"id":"1"}}'
```

### スキーマを調べる（イントロスペクション）

公開されている型の一覧を取得する。本番では無効化することも多い

```graphql
{
  __schema {
    types {
      name
    }
  }
}
```

### リファレンス実装（graphql-js）で試す

```sh
npm install graphql
```

```ts
import { buildSchema, graphql } from 'graphql';

const schema = buildSchema(`type Query { hello: String }`);
const result = await graphql({
  schema,
  source: '{ hello }',
  rootValue: { hello: () => 'world' },
});
// { data: { hello: 'world' } }
```
