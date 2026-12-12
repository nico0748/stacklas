---
intro: SQL の基本を、小さなネットショップのデータ（users と orders の 2 テーブル）を作りながら上から順に読めるようにまとめています。PostgreSQL と SQLite の両方で動く書き方を基本にし、方言で書き方が違うところはそれぞれの例を並べています。
requires: PostgreSQL 15 以降 または SQLite 3.35 以降（ON CONFLICT と RETURNING を使うため。MERGE は PostgreSQL 15 以降のみ）
playground: https://www.db-fiddle.com/
resources:
  - { label: PostgreSQL 日本語ドキュメント（SQL 言語）, url: https://www.postgresql.jp/document/current/html/sql.html }
  - { label: SQLite が理解する SQL（公式リファレンス）, url: https://www.sqlite.org/lang.html }
  - { label: SQLBolt（ブラウザで解く入門演習）, url: https://sqlbolt.com/ }
---

### はじめの一歩

SQL はデータベースに「何が欲しいか」を宣言して問い合わせる言語です。手元で試すなら、インストール不要で 1 ファイルに保存される SQLite が手軽です。

```sh
sqlite3 shop.db    # ファイルがなければ作られる（.quit で終了）
psql -d shop       # PostgreSQL に接続する場合
```

```sql
SELECT 'Hello, SQL!' AS greeting, 1 + 2 AS total;
-- greeting    | total
-- Hello, SQL! | 3
```

キーワードの大文字・小文字は区別されません（読みやすさのためキーワードを大文字にする慣習があります）。文の終わりは `;`、コメントは `--` から行末まで、または `/* ... */` です。文字列は必ずシングルクォート `'...'` で囲みます（ダブルクォートは列名などの識別子用）。

### テーブルを作る

`CREATE TABLE` で列の名前と型、制約を決めます。以降の例はこの 2 つのテーブルを使います。

```sql
CREATE TABLE users (
  id    INTEGER PRIMARY KEY,
  name  TEXT    NOT NULL,
  email TEXT    UNIQUE,
  age   INTEGER CHECK (age >= 0)
);

CREATE TABLE orders (
  id         INTEGER PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users (id),
  item       TEXT    NOT NULL,
  price      INTEGER NOT NULL,
  ordered_at DATE    NOT NULL
);
```

- よく使う型: `INTEGER` / `BIGINT`、`NUMERIC(10, 2)`（金額など正確な小数）、`TEXT` / `VARCHAR(n)`、`DATE` / `TIMESTAMP`、`BOOLEAN`
- 制約: `PRIMARY KEY`（主キー）、`NOT NULL`、`UNIQUE`、`CHECK (条件)`、`REFERENCES`（外部キー）
- ID の自動採番は方言ごとに違います。PostgreSQL は `id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY`、SQLite は `id INTEGER PRIMARY KEY` だけで自動で振られます
- SQLite は型の扱いがゆるく、`DATE` 列にも文字列 `'2026-11-03'` がそのまま入ります。厳密にしたいときは `CREATE TABLE ... STRICT` を使います

列の追加は `ALTER TABLE users ADD COLUMN note TEXT;`、テーブルの削除は `DROP TABLE IF EXISTS users;` です。

### データの追加・更新・削除

```sql
INSERT INTO users (id, name, email, age) VALUES
  (1, 'Alice', 'alice@example.com', 31),
  (2, 'Bob',   'bob@example.com',   25),
  (3, 'Carol', NULL,                42),
  (4, 'Dave',  'dave@example.com',  NULL);

INSERT INTO orders (id, user_id, item, price, ordered_at) VALUES
  (1, 1, 'Keyboard', 12000, '2026-11-03'),
  (2, 1, 'Mouse',     4000, '2026-11-15'),
  (3, 2, 'Monitor',  38000, '2026-11-20'),
  (4, 3, 'Mouse',     4000, '2026-12-01'),
  (5, 1, 'Cable',     1500, '2026-12-05'),
  (6, 2, 'Sticker',    300, '2026-12-06');

UPDATE users SET age = age + 1 WHERE name = 'Bob';   -- Bob は 26 歳に
DELETE FROM orders WHERE price < 1000;                -- Sticker の行を削除
```

`UPDATE` と `DELETE` で `WHERE` を書き忘れると、全行が書き換わり・消えます。実行前に同じ `WHERE` で `SELECT` して対象を確かめる習慣を付けましょう。

### SELECT で取り出す

`SELECT 列 FROM テーブル WHERE 条件 ORDER BY 並び順` が基本形です。`ORDER BY` を書かないと行の順序は保証されません。

```sql
SELECT name, age
FROM users
WHERE age >= 30
ORDER BY age DESC;
-- Carol | 42
-- Alice | 31

SELECT item, price FROM orders ORDER BY price DESC LIMIT 2;
-- Monitor  | 38000
-- Keyboard | 12000

SELECT name FROM users
WHERE name LIKE 'A%' OR age BETWEEN 20 AND 29
ORDER BY id;
-- Alice
-- Bob

SELECT DISTINCT item FROM orders ORDER BY item;
-- Cable / Keyboard / Monitor / Mouse（重複を除く）

SELECT name,
       CASE WHEN age >= 30 THEN '30 代以上' ELSE '29 歳以下' END AS band
FROM users
WHERE age IS NOT NULL
ORDER BY id;
-- Alice | 30 代以上
-- Bob   | 29 歳以下
-- Carol | 30 代以上
```

条件には `=`、`<>`、`<`、`>=`、`AND` / `OR` / `NOT`、`IN (...)`、`BETWEEN a AND b`、`LIKE`（`%` は任意の文字列、`_` は任意の 1 文字）が使えます。`LIMIT` は標準 SQL ではありませんが、PostgreSQL・SQLite・MySQL で使えます（標準の書き方は `FETCH FIRST 2 ROWS ONLY` で、PostgreSQL は対応）。

SELECT 文は書いた順ではなく、`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT` の順に評価されます。`WHERE` で `SELECT` の別名が使えないのはこのためです。

### NULL の扱い

`NULL` は「値がない・不明」を表す特別な値です。`NULL` との比較は真でも偽でもなく「不明」になるため、`=` ではなく `IS NULL` / `IS NOT NULL` で調べます。

```sql
SELECT name FROM users WHERE email IS NULL;   -- Carol
SELECT name FROM users WHERE email = NULL;    -- 0 行（常に「不明」になる）

SELECT name, COALESCE(email, '(未登録)') AS email
FROM users
WHERE id IN (2, 3);
-- Bob   | bob@example.com
-- Carol | (未登録)

SELECT COUNT(*), COUNT(age), ROUND(AVG(age), 1) FROM users;
-- 4 | 3 | 33.0（COUNT(列) と AVG は NULL を数えない）
```

`COALESCE(a, b, ...)` は最初の NULL でない値を返します。`NOT IN (サブクエリ)` の結果に NULL が混ざると 1 行も返らなくなる、という落とし穴もあります（`NOT EXISTS` を使うと安全です）。

### 集計と GROUP BY

`COUNT`・`SUM`・`AVG`・`MIN`・`MAX` は複数行を 1 つの値にまとめる集約関数です。`GROUP BY` でグループごとに集計し、集計後の絞り込みは `HAVING` に書きます。

```sql
SELECT user_id, COUNT(*) AS n, SUM(price) AS total
FROM orders
GROUP BY user_id
HAVING SUM(price) >= 5000
ORDER BY total DESC;
-- 2 | 1 | 38000
-- 1 | 3 | 17500
```

`GROUP BY` を使うとき、`SELECT` に書けるのは「`GROUP BY` に書いた列」と「集約関数」だけです（SQLite は他の列も書けてしまいますが、どの行の値になるかは不定です）。

### JOIN でテーブルを結合

`JOIN ... ON` で複数のテーブルを条件で結び付けます。`AS` でテーブルに短い別名を付けると読みやすくなります。

```sql
SELECT u.name, o.item, o.price
FROM orders AS o
JOIN users AS u ON u.id = o.user_id
WHERE o.price >= 4000
ORDER BY o.id;
-- Alice | Keyboard | 12000
-- Alice | Mouse    | 4000
-- Bob   | Monitor  | 38000
-- Carol | Mouse    | 4000
```

`JOIN`（`INNER JOIN`）は両方に対応する行があるものだけを返します。相手がいない行も残したいときは `LEFT JOIN` を使い、足りない側の列は NULL になります。

```sql
SELECT u.name, COUNT(o.id) AS order_count
FROM users AS u
LEFT JOIN orders AS o ON o.user_id = u.id
GROUP BY u.id, u.name
ORDER BY u.id;
-- Alice | 3
-- Bob   | 1
-- Carol | 1
-- Dave  | 0
```

### サブクエリと WITH 句

問い合わせの中に問い合わせ（サブクエリ）を書けます。長くなる場合は `WITH 名前 AS (...)`（CTE: 共通テーブル式）で途中結果に名前を付けると、上から順に読める SQL になります。

```sql
SELECT name FROM users
WHERE id IN (SELECT user_id FROM orders WHERE item = 'Mouse')
ORDER BY name;
-- Alice
-- Carol

WITH totals AS (
  SELECT user_id, SUM(price) AS total
  FROM orders
  GROUP BY user_id
)
SELECT u.name, t.total
FROM totals AS t
JOIN users AS u ON u.id = t.user_id
WHERE t.total > (SELECT AVG(total) FROM totals);
-- Bob | 38000
```

`WITH RECURSIVE` を使うと、連番の生成や木構造（組織図・カテゴリ階層）のたどり方が書けます。

```sql
WITH RECURSIVE nums (n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 5
)
SELECT SUM(n) AS total FROM nums;
-- 15
```

### ウィンドウ関数

`関数() OVER (...)` は、行をまとめずに「その行から見た集計」を列として付け足します。累計・順位・前の行との差分などに使います。

```sql
SELECT item, price, ordered_at,
       SUM(price) OVER (ORDER BY ordered_at) AS running_total,
       RANK() OVER (ORDER BY price DESC) AS price_rank
FROM orders
ORDER BY ordered_at;
-- Keyboard | 12000 | 2026-11-03 | 12000 | 2
-- Mouse    |  4000 | 2026-11-15 | 16000 | 3
-- Monitor  | 38000 | 2026-11-20 | 54000 | 1
-- Mouse    |  4000 | 2026-12-01 | 58000 | 3
-- Cable    |  1500 | 2026-12-05 | 59500 | 5
```

`PARTITION BY` でグループごとに番号を振り、「ユーザーごとの最高額の注文」のような問い合わせが書けます。

```sql
WITH ranked AS (
  SELECT user_id, item, price,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY price DESC) AS rn
  FROM orders
)
SELECT user_id, item, price FROM ranked WHERE rn = 1 ORDER BY user_id;
-- 1 | Keyboard | 12000
-- 2 | Monitor  | 38000
-- 3 | Mouse    | 4000
```

ほかに `LAG(price) OVER (...)`（前の行の値）、`DENSE_RANK()`、`AVG(...) OVER (... ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`（移動平均）などがあります。

### UPSERT と RETURNING

「なければ追加、あれば更新」は `INSERT ... ON CONFLICT` で書けます（PostgreSQL と SQLite で同じ構文）。`RETURNING` を付けると、追加・更新した行をそのまま受け取れます。

```sql
INSERT INTO users (id, name, email, age)
VALUES (2, 'Bob', 'bob@example.net', 26)
ON CONFLICT (id) DO UPDATE SET email = excluded.email
RETURNING id, name, email;
-- 2 | Bob | bob@example.net
```

標準 SQL の書き方は `MERGE` です。PostgreSQL 15 以降で使えます（SQLite は未対応）。

```sql
-- PostgreSQL
MERGE INTO users AS u
USING (VALUES (2, 'Bob', 'bob@example.net', 26)) AS s (id, name, email, age)
ON u.id = s.id
WHEN MATCHED THEN UPDATE SET email = s.email
WHEN NOT MATCHED THEN INSERT (id, name, email, age) VALUES (s.id, s.name, s.email, s.age);
```

### トランザクション

複数の変更を「全部成功するか、全部なかったことにするか」の単位にまとめます。`BEGIN` で始め、`COMMIT` で確定、`ROLLBACK` で取り消します。

```sql
BEGIN;
DELETE FROM orders;
SELECT COUNT(*) FROM orders;   -- 0
ROLLBACK;                      -- 削除を取り消す
SELECT COUNT(*) FROM orders;   -- 5
```

送金のように「A から引いて B に足す」処理は、途中で失敗しても片方だけが反映されないよう必ずトランザクションで囲みます。

### インデックスと実行計画

`WHERE` や `JOIN` でよく使う列にはインデックスを作ると検索が速くなります（その分、書き込みは少し遅くなります）。データベースがどう実行するかは `EXPLAIN` で確かめます。

```sql
CREATE INDEX idx_orders_user_id ON orders (user_id);
```

```sql
-- SQLite
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE user_id = 1;
-- SEARCH orders USING INDEX idx_orders_user_id (user_id=?)
```

```sql
-- PostgreSQL（ANALYZE を付けると実際に実行して時間も出す）
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 1;
```

`SCAN`（PostgreSQL では `Seq Scan`）は全行を読んでいる印です。ただし行数が少ないうちは、インデックスがあっても全件読みのほうが速いと判断されることがあります。

### ビューと外部キー

よく使う問い合わせは `CREATE VIEW` で名前を付けて、テーブルのように使えます。

```sql
CREATE VIEW user_totals AS
SELECT u.id, u.name, COALESCE(SUM(o.price), 0) AS total
FROM users AS u
LEFT JOIN orders AS o ON o.user_id = u.id
GROUP BY u.id, u.name;

SELECT name, total FROM user_totals WHERE total > 10000 ORDER BY total DESC;
-- Bob   | 38000
-- Alice | 17500
```

外部キー（`REFERENCES`）があると、存在しないユーザーへの注文はエラーで拒否されます。SQLite は互換性のため外部キーの検査が既定でオフなので、接続ごとに有効にします。

```sql
-- SQLite
PRAGMA foreign_keys = ON;
```

```sql
INSERT INTO orders (id, user_id, item, price, ordered_at)
VALUES (9, 99, 'Ghost', 100, '2026-12-10');
-- エラー: FOREIGN KEY constraint failed（PostgreSQL: violates foreign key constraint）
```

### 文字列・日付と方言の違い

文字列の連結は標準の `||` が PostgreSQL・SQLite で使えます（MySQL は `CONCAT()`）。型変換は `CAST(値 AS 型)` が共通です。

```sql
SELECT name || ' <' || COALESCE(email, '-') || '>' AS label,
       UPPER(name) AS upper_name,
       LENGTH(name) AS len,
       CAST('42' AS INTEGER) + 1 AS n
FROM users
WHERE id = 1;
-- Alice <alice@example.com> | ALICE | 5 | 43
```

日付の関数はデータベースごとの違いが大きい部分です。月ごとの売上を出す例を比べます。

```sql
-- PostgreSQL
SELECT to_char(ordered_at, 'YYYY-MM') AS month, SUM(price) AS sales
FROM orders
GROUP BY month
ORDER BY month;
-- 2026-11 | 54000
-- 2026-12 | 5500
```

```sql
-- SQLite
SELECT strftime('%Y-%m', ordered_at) AS month, SUM(price) AS sales
FROM orders
GROUP BY month
ORDER BY month;
-- 2026-11 | 54000
-- 2026-12 | 5500
```

今日の日付は PostgreSQL では `CURRENT_DATE`、7 日後は `CURRENT_DATE + 7`、SQLite では `date('now')`、`date('now', '+7 days')` です。

### アプリから使うときの注意

プログラムから SQL を組み立てるときは、値を文字列連結で埋め込まず、必ずプレースホルダー（`?` や `$1`）で渡します。連結すると SQL インジェクションの脆弱性になります。

```python
import sqlite3

conn = sqlite3.connect("shop.db")
name = "Alice'; DROP TABLE users; --"   # 悪意のある入力
rows = conn.execute("SELECT id, name FROM users WHERE name = ?", (name,)).fetchall()
print(rows)   # [] （入力はただの文字列として扱われる）
```

### 練習問題

すべてのユーザーについて「最初の注文日」と「注文の合計金額」を求め、合計の多い順に並べてください。注文が 1 件もないユーザーも、合計 0 として表示します。

<details>
<summary>解答例</summary>

```sql
SELECT u.name,
       MIN(o.ordered_at) AS first_order,
       COALESCE(SUM(o.price), 0) AS total
FROM users AS u
LEFT JOIN orders AS o ON o.user_id = u.id
GROUP BY u.id, u.name
ORDER BY total DESC;
-- Bob   | 2026-11-20 | 38000
-- Alice | 2026-11-03 | 17500
-- Carol | 2026-12-01 | 4000
-- Dave  | NULL       | 0
```

</details>
