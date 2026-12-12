---
name:
  en: SQL
aliases:
  - Structured Query Language
  - ISO/IEC 9075
  - 標準SQL
category:
  main: languages
  sub: language
tags:
  - spec
summary:
  ja: リレーショナルデータベースのテーブルを定義し、データを追加・更新・問い合わせるための宣言型言語。ISO/IEC 9075 として標準化され、PostgreSQL・MySQL・SQLite などの RDB に加え、DuckDB や BigQuery などの分析基盤でも共通語として使われる。製品ごとに方言があり、最新規格の SQL:2023 ではプロパティグラフ問い合わせ（SQL/PGQ）と JSON 型が加わった。
  en: The standard declarative language for defining, querying and updating relational data.
useCases:
  - データベースのテーブルを定義してデータを追加・更新したいとき
  - 複数のテーブルを結合・集計してレポートの数字を出したいとき
  - PostgreSQLやSQLiteなどから目的のデータを取り出したいとき
links:
  website: https://www.iso.org/standard/76584.html
  docs: https://www.postgresql.jp/document/current/html/sql.html
version: SQL:2023
platforms:
  - linux
  - macos
  - windows
languages:
  - sql
relations:
  pairs:
    - postgresql
    - sqlite
    - mysql
    - duckdb
    - sqlfluff
---

### SQLite のシェルで試す

SQL ファイルを流し込み、結果を表形式で表示する

```sh
sqlite3 shop.db < schema.sql
sqlite3 -table shop.db "SELECT * FROM users LIMIT 5;"
```

シェル内で使うドットコマンド

```text
.tables                         -- テーブル一覧
.schema users                   -- CREATE 文を表示
.mode table                     -- 結果を罫線付きの表にする
.import --csv users.csv users   -- CSV をテーブルに取り込む
.read query.sql                 -- ファイルの SQL を実行
```

### psql のメタコマンド

接続して SQL ファイルを実行

```sh
psql "postgresql://app@localhost:5432/shop" -f migrate.sql
```

```text
\l            -- データベース一覧
\dt           -- テーブル一覧
\d users      -- テーブル定義（列・インデックス・制約）
\x auto       -- 列が多い結果を縦に表示
\timing on    -- 実行時間を表示
\i query.sql  -- ファイルの SQL を実行
```

### 整形と Lint

SQLFluff で方言を指定して検査・自動修正

```sh
sqlfluff lint queries/ --dialect postgres
sqlfluff fix queries/ --dialect sqlite
```
