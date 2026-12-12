---
name:
  en: Apollo Server
aliases:
  - '@apollo/server'
  - apollo
  - Apollo GraphQL
category:
  main: web
  sub: backend
tags:
  - oss
  - library
icon: devicon:apollographql/apollographql-original.svg
summary:
  ja: Apollo GraphQL社のGraphQLサーバー実装。スキーマとリゾルバーを渡すだけで動き、単体起動のほかExpressなどにミドルウェアとして組み込める。Apollo Federationで複数サービスのスキーマを統合する構成でも使われる。
  en: A spec-compliant GraphQL server.
useCases:
  - スキーマとリゾルバーを渡すだけで GraphQL サーバーを立てたいとき
  - 既存の Express アプリに GraphQL のエンドポイントを追加したいとき
  - Apollo Federation で複数サービスのスキーマを統合したいとき
links:
  website: https://www.apollographql.com/docs/apollo-server
  repo: https://github.com/apollographql/apollo-server
  docs: https://www.apollographql.com/docs/apollo-server
sources:
  github: apollographql/apollo-server
  npm: '@apollo/server'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - javascript
relations:
  depends:
    - nodejs
  pairs:
    - express
---

### インストール

```sh
npm install @apollo/server graphql
```

### 単体で起動

```js
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

const typeDefs = `#graphql
  type Query {
    hello: String
  }
`;
const resolvers = { Query: { hello: () => 'world' } };

const server = new ApolloServer({ typeDefs, resolvers });
const { url } = await startStandaloneServer(server, { listen: { port: 4000 } });
console.log(`Server ready at ${url}`);
```

起動後、表示された URL をブラウザで開くと Apollo Sandbox からクエリを試せる

```sh
node server.mjs
```
