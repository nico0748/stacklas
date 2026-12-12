---
name:
  en: SQLFluff
aliases:
  - sqlfluff
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: 多数のSQL方言（PostgreSQL・MySQL・BigQuery・Snowflakeなど）に対応したSQLのLinter兼フォーマッタ。JinjaやdbtのテンプレートSQLも展開して検査でき、データ基盤のSQLレビュー自動化によく使われる。
  en: A modular SQL linter and auto-formatter with support for multiple dialects and templated code.
useCases:
  - SQL のスタイルをチームで統一したいとき
  - dbt や Jinja のテンプレート SQL を検査したいとき
  - BigQuery や Snowflake の方言に合わせて SQL を整形したいとき
links:
  website: https://www.sqlfluff.com/
  repo: https://github.com/sqlfluff/sqlfluff
  docs: https://docs.sqlfluff.com/
sources:
  github: sqlfluff/sqlfluff
  pypi: sqlfluff
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - sql
relations:
  pairs:
    - postgresql
    - mysql
    - pre-commit
---

### よく使うコマンド

インストール

```sh
pip install sqlfluff
```

方言を指定して検査

```sh
sqlfluff lint queries/ --dialect postgres
```

自動修正

```sh
sqlfluff fix queries/ --dialect postgres
```

### 設定（.sqlfluff）

```ini
[sqlfluff]
dialect = bigquery
templater = jinja
max_line_length = 120

[sqlfluff:rules:capitalisation.keywords]
capitalisation_policy = upper
```
