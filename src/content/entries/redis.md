---
name:
  en: Redis
category:
  main: data
  sub: nosql
tags:
  - server
icon: devicon:redis/redis-original.svg
summary:
  ja: インメモリのキーバリューストア。キャッシュ、セッション、キュー、Pub/Subなどに使われる。
  en: In-memory data store.
useCases:
  - DB の前段にキャッシュを置いて応答を速くしたいとき
  - Web アプリのセッションやレート制限のカウンタを管理したいとき
  - Pub/Sub や簡易ジョブキューをシンプルに実装したいとき
links:
  website: https://redis.io/
  repo: https://github.com/redis/redis
  docs: https://redis.io/docs/latest/
sources:
  github: redis/redis
platforms:
  - linux
  - macos
languages:
  - c
---

### redis-cli

接続

```sh
redis-cli -h localhost -p 6379
```

値の読み書き（有効期限つき）

```text
SET key value EX 60
GET key
TTL key
```

キーを探索（本番ではKEYSよりSCAN）

```text
SCAN 0 MATCH user:* COUNT 100
```
