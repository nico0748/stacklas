---
name:
  en: LanceDB
aliases:
  - lancedb
  - Lance
category:
  main: data
  sub: vector
tags:
  - oss
  - embedded
  - library
summary:
  ja: Lance列指向フォーマット上に作られた組み込み型のマルチモーダルDB。SQLiteのようにアプリ内で動き、ローカルディスクやS3に置いたデータへベクトル・全文・ハイブリッド検索ができる。コアはRust製でPython/TypeScript/Rust SDKがある。OSS版はApache-2.0（分散版のEnterpriseは商用）。
  en: Developer-friendly, embedded retrieval engine for multimodal AI.
useCases:
  - サーバーなしでアプリに組み込めるベクトル検索 DB が欲しいとき
  - S3 に置いたデータへ直接ベクトル検索やハイブリッド検索をしたいとき
  - 画像やテキストなどマルチモーダルなデータを一緒に管理したいとき
links:
  website: https://lancedb.com/
  repo: https://github.com/lancedb/lancedb
  docs: https://docs.lancedb.com/
sources:
  github: lancedb/lancedb
  pypi: lancedb
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - python
  - typescript
relations:
  alternatives:
    - chroma
    - pgvector
  pairs:
    - pandas
    - polars
---

### インストール

```sh
pip install lancedb
npm i @lancedb/lancedb
```

### 基本操作（Python）

ディレクトリ（または s3://）に接続してテーブルを作る

```python
import lancedb

db = lancedb.connect("./lancedb-data")
tbl = db.create_table("items", data=[
    {"vector": [0.1, 0.2], "text": "foo", "price": 10.0},
    {"vector": [0.9, 0.8], "text": "bar", "price": 20.0},
])

hits = tbl.search([0.1, 0.25]).where("price < 15").limit(2).to_pandas()
print(hits)
```

既存テーブルを開く / 追加

```python
tbl = db.open_table("items")
tbl.add([{"vector": [0.5, 0.5], "text": "baz", "price": 5.0}])
```
