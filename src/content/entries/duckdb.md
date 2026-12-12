---
name:
  en: DuckDB
category:
  main: data
  sub: rdb
tags:
  - oss
  - embedded
icon: devicon:duckdb/duckdb-original.svg
summary:
  ja: 分析向けの組み込み型カラムナーデータベース。CSVやParquetを直接SQLで集計でき、「分析版SQLite」と呼ばれる。
  en: In-process analytical SQL database.
useCases:
  - 手元の CSV や Parquet をサーバーなしで SQL 集計したいとき
  - Python のノートブックで大きめのデータを高速に分析したいとき
  - SQLite では遅い集計クエリをローカルで回したいとき
links:
  website: https://duckdb.org/
  repo: https://github.com/duckdb/duckdb
  docs: https://duckdb.org/docs/
sources:
  github: duckdb/duckdb
  pypi: duckdb
platforms:
  - linux
  - macos
  - windows
languages:
  - sql
  - python
relations:
  alternatives:
    - sqlite
  pairs:
    - pandas
    - polars
---

### よく使うクエリ

CSVを直接クエリ

```sql
SELECT * FROM 'data.csv' LIMIT 10;
```

Parquetを集計

```sql
SELECT category, count(*) FROM 'logs/*.parquet' GROUP BY 1;
```

CLIで一発実行

```sh
duckdb -c "SELECT count(*) FROM 'data.csv'"
```
