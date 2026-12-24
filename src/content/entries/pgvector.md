---
name:
  en: pgvector
category:
  main: data
  sub: vector
tags:
  - oss
icon: devicon:postgresql/postgresql-original.svg
summary:
  ja: PostgreSQLにベクトル型と近傍検索を追加する拡張機能。既存のPostgreSQLでRAGなどの埋め込み検索ができる。
  en: Vector similarity search for Postgres.
useCases:
  - 既存の PostgreSQL に埋め込み検索を追加したいとき
  - ベクトル DB を別に立てずに RAG を実装したいとき
  - 業務データとベクトルを同じ SQL で結合して検索したいとき
links:
  repo: https://github.com/pgvector/pgvector
sources:
  github: pgvector/pgvector
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
languages:
  - sql
relations:
  depends:
    - postgresql
  alternatives:
    - qdrant
---

### SQL

有効化とテーブル作成

```sql
CREATE EXTENSION vector;
CREATE TABLE items (id bigserial PRIMARY KEY, embedding vector(1536));
```

コサイン距離で近傍検索

```sql
SELECT id FROM items ORDER BY embedding <=> $1 LIMIT 5;
```

HNSW インデックス

```sql
CREATE INDEX ON items USING hnsw (embedding vector_cosine_ops);
```
