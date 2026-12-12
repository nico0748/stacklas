---
name:
  en: SQLite
category:
  main: data
  sub: rdb
tags:
  - oss
  - embedded
icon: devicon:sqlite/sqlite-original.svg
summary:
  ja: ファイル1つで動く組み込み型のリレーショナルデータベース。サーバー不要で、モバイルアプリやローカルツールで広く使われる。
  en: Self-contained, serverless SQL database engine.
useCases:
  - サーバーを立てずにアプリ内へ小さなデータベースを組み込みたいとき
  - モバイルアプリやデスクトップアプリでローカルにデータを保存したいとき
  - テストやプロトタイプで手軽に SQL を使いたいとき
links:
  website: https://sqlite.org/
  docs: https://sqlite.org/docs.html
license: Public Domain
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
languages:
  - sql
  - c
---

### sqlite3 CLI

DBを開く

```sh
sqlite3 app.db
```

テーブル一覧とスキーマ

```text
.tables
.schema users
```

CSVをインポート

```text
.mode csv
.import data.csv items
```
