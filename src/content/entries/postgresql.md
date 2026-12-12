---
name:
  en: PostgreSQL
aliases:
  - Postgres
  - psql
category:
  main: data
  sub: rdb
tags:
  - oss
  - server
icon: devicon:postgresql/postgresql-original.svg
summary:
  ja: 高機能なオープンソースのリレーショナルデータベース。JSON、全文検索、拡張機能（pgvectorなど）が充実している。
  en: Advanced open source relational database.
useCases:
  - 本格的な Web サービスのメイン DB を OSS で構築したいとき
  - JSON 列や全文検索を RDB の中でまとめて扱いたいとき
  - pgvector などの拡張で DB の機能を足したいとき
links:
  website: https://www.postgresql.org/
  repo: https://github.com/postgres/postgres
  docs: https://www.postgresql.org/docs/
sources:
  github: postgres/postgres
  endoflife: postgresql
  versionFrom: endoflife
license: PostgreSQL
platforms:
  - linux
  - macos
  - windows
languages:
  - sql
relations:
  alternatives:
    - sqlite
---

### psql

接続

```sh
psql -h localhost -U postgres -d mydb
```

DB一覧 / テーブル一覧 / テーブル定義

```text
\l
\dt
\d users
```

SQLファイルを実行

```sh
psql -d mydb -f schema.sql
```

### バックアップ

ダンプとリストア

```sh
pg_dump -Fc mydb > mydb.dump
pg_restore -d mydb mydb.dump
```

### Docker で起動

ローカル開発用

```sh
docker run -d --name pg -e POSTGRES_PASSWORD=pass -p 5432:5432 postgres:17
```
