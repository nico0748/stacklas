---
name:
  en: sqlite-vec
aliases:
  - vec0
  - sqlite-vss
category:
  main: data
  sub: vector
tags:
  - oss
  - library
  - embedded
summary:
  ja: SQLiteにベクトル検索を追加する拡張機能。vec0 仮想テーブルに float・int8・バイナリのベクトルを格納してSQLでKNN検索でき、依存なしのC製なのでSQLiteが動く所（ブラウザのWASMやRaspberry Piも）ならどこでも使える。sqlite-vss の後継でMozilla Builders支援。v1前のため破壊的変更あり。MIT/Apache-2.0のデュアルライセンス。
  en: An extremely small, "fast enough" vector search SQLite extension that runs anywhere!
links:
  website: https://alexgarcia.xyz/sqlite-vec/
  repo: https://github.com/asg017/sqlite-vec
sources:
  github: asg017/sqlite-vec
  pypi: sqlite-vec
  npm: sqlite-vec
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - c
  - sql
  - python
  - javascript
relations:
  depends:
    - sqlite
  alternatives:
    - pgvector
    - lancedb
---

### インストール

各言語のパッケージから入れる

```sh
pip install sqlite-vec
npm install sqlite-vec
cargo add sqlite-vec
```

### テーブル作成と KNN 検索

vec0 仮想テーブルを作り、MATCH と distance で近傍を取る

```sql
.load ./vec0
create virtual table vec_examples using vec0(sample_embedding float[8]);
insert into vec_examples(rowid, sample_embedding)
  values (1, '[-0.200, 0.250, 0.341, -0.211, 0.645, 0.935, -0.316, -0.924]');
select rowid, distance from vec_examples
where sample_embedding match '[0.890, 0.544, 0.825, 0.961, 0.358, 0.0196, 0.521, 0.175]'
order by distance limit 2;
```

### Python から読み込む

標準の sqlite3 に拡張を読み込む

```python
import sqlite3
import sqlite_vec

db = sqlite3.connect(":memory:")
db.enable_load_extension(True)
sqlite_vec.load(db)
db.enable_load_extension(False)
print(db.execute("select vec_version()").fetchone())
```
