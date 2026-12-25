---
can:
  - { text: 画面 1 つ分の入れ子のデータを、1 回の問い合わせで JSON にして受け取れる, see: 入れ子の JSON を 1 回で組み立てる }
  - { text: 生のアクセスログから「ひと続きの訪問」を切り出して集計できる, see: アクセスログを訪問単位に区切る }
  - { text: 何段あるか分からない階層をたどり、数量を掛け合わせて計算できる, see: 部品表を展開して買い足す数を出す }
  - { text: 二重予約の禁止のような業務ルールを、データベース自体に守らせられる, see: 会議室の二重予約を制約だけで防ぐ }
  - { text: サーバーを立てずに、手元の CSV ファイルへ直接問い合わせられる, see: DuckDB で CSV に直接問い合わせる }
checked: PostgreSQL 16.16 で全例を実行（Python 3.13 + psycopg 3.3 / SQLAlchemy 2.1、Node.js 22 + Drizzle ORM 0.45、DuckDB 2.0）。製品差は SQLite 3.45 / 3.55 と MySQL 8.0 でも確認
note: 例は PostgreSQL 用です。users と orders は、学習ガイドの基礎で作ったテーブルを使います。
---

## この言語ならではの書き方

### 右辺がすべて更新前の値になる UPDATE

> 2 つの列の入れ替えや番号の振り直しを、一時変数もループも使わずに 1 文で書ける。

`SET` に並べた代入は、上から順に実行されるわけではありません。右辺をすべて更新前の行で計算してから、いっせいに書き込みます。

```sql
CREATE TABLE shifts (day DATE PRIMARY KEY, early TEXT, late TEXT);
INSERT INTO shifts VALUES ('2026-12-01', 'Alice', 'Bob');

UPDATE shifts SET early = late, late = early
RETURNING *;
-- 2026-12-01 | Bob | Alice
```

MySQL は標準と違って左から順に代入するため、同じ文で両方とも Bob になります。

重複の検査は、PostgreSQL と SQLite では 1 行書き込むたびに走ります。文が終われば重複しない更新でも、途中でぶつかるとエラーです。PostgreSQL では、制約に `DEFERRABLE` を付けると検査が文の終わりに移ります。

```sql
CREATE TABLE playlist (pos INTEGER PRIMARY KEY, title TEXT NOT NULL);
INSERT INTO playlist VALUES (1, 'Intro'), (2, 'Main'), (3, 'Outro');

UPDATE playlist SET pos = pos + 1;
-- ERROR:  duplicate key value violates unique constraint "playlist_pkey"
-- DETAIL:  Key (pos)=(2) already exists.

ALTER TABLE playlist
  DROP CONSTRAINT playlist_pkey,
  ADD PRIMARY KEY (pos) DEFERRABLE;

UPDATE playlist SET pos = pos + 1 RETURNING *;
-- 2 | Intro
-- 3 | Main
-- 4 | Outro
```

`DEFERRABLE` にした制約は `ON CONFLICT` の対象に指定できません。並び順のように番号をまとめてずらす列だけに付けます。

### 行の値をまとめて比べる

> 「前のページの続き」を、同じ値の行が並んでいても抜けや重複なしに取り出せる。

列をかっこで囲むと、組のまま比較できます。`(price, id) < (4000, 4)` は、まず `price` を比べ、同じなら `id` を比べます。価格の高い順に 3 件ずつ見せる画面で、2 ページ目を取る例です。

```sql
SELECT id, item, price FROM orders
ORDER BY price DESC, id DESC LIMIT 3;
-- 3 | Monitor  | 38000
-- 1 | Keyboard | 12000
-- 4 | Mouse    | 4000

-- 最後に見せた行 (4000, 4) より後ろ
SELECT id, item, price FROM orders
WHERE (price, id) < (4000, 4)
ORDER BY price DESC, id DESC LIMIT 3;
-- 2 | Mouse | 4000
-- 5 | Cable | 1500

-- price だけで続きを取ると、同額の Mouse（id 2）が抜ける
SELECT id, item, price FROM orders
WHERE price < 4000
ORDER BY price DESC, id DESC LIMIT 3;
-- 5 | Cable | 1500
```

`OFFSET 3` でも同じ 2 件が取れますが、飛ばす行も毎回読むため、後ろのページほど遅くなります。組の比較なら `(price, id)` のインデックスで続きの位置から読み始められます。「37 ページ目へ飛ぶ」画面には `OFFSET`、「もっと見る」には組の比較が向いています。並びの向きが列ごとに違うとき（`price DESC, id ASC`）は、この書き方を使えません。

### 二重の NOT EXISTS で「すべて」を表す

> 「指定した商品を全部買った人」のように、すべてを満たす相手を探せる。

SQL には「ある」を調べる `EXISTS` はあっても、その対になる「すべての行が条件を満たす」を調べる `FOR ALL` のような述語がありません。そこで「買っていない必須商品が、存在しない」と二重に否定します。

```sql
WITH need (item) AS (VALUES ('Keyboard'), ('Mouse'))
SELECT u.name
FROM users AS u
WHERE NOT EXISTS (              -- 次のような必須商品がない
  SELECT 1 FROM need AS n
  WHERE NOT EXISTS (            --   この人の注文に見つからない
    SELECT 1 FROM orders AS o
    WHERE o.user_id = u.id AND o.item = n.item
  )
);
-- Alice
```

個数を数えて `HAVING COUNT(DISTINCT o.item) = 2` と比べる書き方もあります。違いが出るのは必須商品が 0 件のときです。

```sql
WITH need (item) AS (SELECT 'x' WHERE false)   -- 必須商品なし
SELECT u.name
FROM users AS u
JOIN orders AS o ON o.user_id = u.id
JOIN need AS n ON n.item = o.item
GROUP BY u.id, u.name
HAVING COUNT(DISTINCT o.item) = (SELECT COUNT(*) FROM need);
-- 0 行（二重の NOT EXISTS なら 4 人全員が返る）
```

「条件がなければ全員が合格」としたい権限や受講要件の判定では、二重の `NOT EXISTS` を使います。

### 制約をすり抜ける NULL

> CHECK と UNIQUE を付けたのに変なデータが入る理由と、それを塞ぐ書き方。

`WHERE` は条件が「不明」の行を捨てますが、`CHECK` は「不明」を通します。`UNIQUE` も、PostgreSQL や SQLite では NULL どうしを別の値とみなします。

```sql
CREATE TABLE coupons (
  code    TEXT NOT NULL,
  user_id INTEGER,                              -- NULL は「全員向け」
  rate    INTEGER CHECK (rate BETWEEN 1 AND 50),
  UNIQUE (code, user_id)
);
INSERT INTO coupons VALUES ('XMAS', NULL, NULL), ('XMAS', NULL, NULL);
SELECT COUNT(*) FROM coupons;
-- 2（割引率なしのクーポンが、二重に登録された）
```

`rate` には `NOT NULL` を足します。`user_id` は NULL に意味があるので、PostgreSQL 15 以降の `NULLS NOT DISTINCT` で「NULL どうしも同じ」と宣言します。

```sql
TRUNCATE coupons;
ALTER TABLE coupons
  ALTER COLUMN rate SET NOT NULL,
  ADD UNIQUE NULLS NOT DISTINCT (code, user_id);

INSERT INTO coupons VALUES ('XMAS', NULL, 20), ('XMAS', NULL, 20);
-- ERROR:  duplicate key value violates unique constraint "coupons_code_user_id_key1"
-- DETAIL:  Key (code, user_id)=(XMAS, null) already exists.

SELECT NULL = NULL AS eq, NULL IS NOT DISTINCT FROM NULL AS same;
-- NULL | t
```

比較で NULL も 1 つの値として扱うには `IS DISTINCT FROM`（違う）と `IS NOT DISTINCT FROM`（同じ）を使います。変更前後の値を比べる場面では、`<>` だと NULL からの変更を見落とすので、こちらを選びます。

### FILTER で集計ごとに条件を変える

> 縦に並んだデータを 1 回読むだけで、条件の違う集計を横に並べた表にできる。

`WHERE` は問い合わせ全体に効きます。集約関数の後ろの `FILTER (WHERE ...)` は、その関数に渡す行だけを絞ります。

```sql
SELECT to_char(ordered_at, 'YYYY-MM') AS month,
       COUNT(*)                                      AS orders,
       COUNT(*)        FILTER (WHERE item = 'Mouse') AS mouse,
       SUM(price)      FILTER (WHERE price >= 10000) AS big_sales,
       COUNT(DISTINCT user_id)                       AS buyers
FROM orders
GROUP BY month
ORDER BY month;
-- 2026-11 | 3 | 1 | 50000 | 2
-- 2026-12 | 2 | 1 | NULL  | 2
```

`FILTER` で 1 行も残らないと、`COUNT` は 0、`SUM` は NULL です。0 と表示したいなら `COALESCE` で包みます。`FILTER` は標準 SQL で、SQLite でも使えます。対応していない製品では `SUM(CASE WHEN price >= 10000 THEN price END)` と書きます。条件をグループ全体から落としてよいときは、`WHERE` のほうが読む行を減らせます。

## 一歩進んだ記法

### LATERAL で行ごとに問い合わせる

> 「ユーザーごとに新しい順で 2 件」を、for-each のように書いて取り出せる。

`FROM` に書いたサブクエリは、ふつう隣のテーブルの列を参照できません。`LATERAL` を付けると参照でき、左の 1 行ごとに右の問い合わせが評価されます。標準 SQL の書き方ですが、SQLite にはありません。

```sql
SELECT u.name, r.item, r.ordered_at
FROM users AS u
LEFT JOIN LATERAL (
  SELECT item, ordered_at
  FROM orders
  WHERE user_id = u.id          -- 左の行を参照している
  ORDER BY ordered_at DESC
  LIMIT 2
) AS r ON true
ORDER BY u.id, r.ordered_at DESC;
-- Alice | Cable   | 2026-12-05
-- Alice | Mouse   | 2026-11-15
-- Bob   | Monitor | 2026-11-20
-- Carol | Mouse   | 2026-12-01
-- Dave  | NULL    | NULL
```

絞り込みは中の `WHERE` で済んでいるので、`ON` には `true` を書きます。`CROSS JOIN LATERAL` にすると、注文のない Dave は消えます。

グループごとに 1 件でよければ、標準にはない PostgreSQL の `DISTINCT ON` で短く書けます。`ORDER BY` の先頭は `DISTINCT ON` の列にそろえないとエラーになります。

```sql
SELECT DISTINCT ON (user_id) user_id, item, ordered_at
FROM orders
ORDER BY user_id, ordered_at DESC;
-- 1 | Cable   | 2026-12-05
-- 2 | Monitor | 2026-11-20
-- 3 | Mouse   | 2026-12-01
```

### ウィンドウの枠を決める ROWS と RANGE

> 累計が飛んだり最後の値がずれたりする原因を直し、「直近 14 日の合計」も出せる。

ウィンドウ関数が見る行の範囲を枠（フレーム）と呼びます。`ORDER BY` だけを書いたときの枠は「先頭から、並び順が同じ値の行まで」です。同額の行があると、累計がまとめて進みます。

```sql
SELECT item, price,
       SUM(price) OVER w                            AS by_range,
       SUM(price) OVER (w ROWS UNBOUNDED PRECEDING) AS by_rows,
       LAST_VALUE(item) OVER w                      AS last_wrong,
       LAST_VALUE(item) OVER (w ROWS BETWEEN UNBOUNDED PRECEDING
                                     AND UNBOUNDED FOLLOWING) AS last_right
FROM orders
WINDOW w AS (ORDER BY price)
ORDER BY price;
-- Cable    |  1500 |  1500 |  1500 | Cable    | Monitor
-- Mouse    |  4000 |  9500 |  5500 | Mouse    | Monitor
-- Mouse    |  4000 |  9500 |  9500 | Mouse    | Monitor
-- Keyboard | 12000 | 21500 | 21500 | Keyboard | Monitor
-- Monitor  | 38000 | 59500 | 59500 | Monitor  | Monitor
```

`ROWS` は行数で枠を数えるので 1 行ずつ進みます。`LAST_VALUE` が末尾にならないのも、既定の枠が今の行で終わるためです。`WINDOW w AS (...)` は、枠の土台に名前を付けて使い回す書き方です。

`RANGE` は並び順の値の差で枠を決めます。注文のない日があっても「直近 14 日」がずれません。

```sql
SELECT item, ordered_at,
       SUM(price) OVER (
         ORDER BY ordered_at
         RANGE BETWEEN INTERVAL '13 days' PRECEDING AND CURRENT ROW
       ) AS last_14_days
FROM orders
ORDER BY ordered_at;
-- Keyboard | 2026-11-03 | 12000
-- Mouse    | 2026-11-15 | 16000
-- Monitor  | 2026-11-20 | 42000
-- Mouse    | 2026-12-01 | 42000
-- Cable    | 2026-12-05 |  5500
```

「直近 3 件」は `ROWS`、「直近 14 日」は `RANGE` です。SQLite の枠には `INTERVAL` を書けず、構文エラーになります。

### WITH の中で書き換える

> 古い行を別の表へ移し、移した件数を受け取るところまでを 1 文で済ませる。

PostgreSQL では `WITH` の中に `DELETE`・`UPDATE`・`INSERT` を書けます。`RETURNING` で返した行が、次の段の入力になります。

```sql
BEGIN;
CREATE TABLE orders_archive (LIKE orders);

WITH moved AS (
  DELETE FROM orders WHERE ordered_at < DATE '2026-12-01'
  RETURNING *
), saved AS (
  INSERT INTO orders_archive SELECT * FROM moved
  RETURNING price
)
SELECT COUNT(*) AS moved_rows, SUM(price) AS moved_total,
       (SELECT COUNT(*) FROM orders) AS left_in_orders
FROM saved;
-- 3 | 54000 | 5

SELECT COUNT(*) FROM orders;
-- 2
ROLLBACK;   -- 例なので元に戻す（orders は 5 件のまま）
```

3 件を消したのに、同じ文の中で数えた `orders` は 5 件のままです。1 つの文に含まれる問い合わせは、すべて文の開始時点のデータを見ます。書き換えの結果は `RETURNING` で受け取り、テーブルから読み直す必要があるときはトランザクションの中で文を分けます。

### 小計と総計を同時に出す GROUPING SETS

> 明細・小計・総計の行がそろった売上表を、UNION ALL で継ぎ足さずに作れる。

`GROUPING SETS` には、集計の単位を複数並べます。`()` は全体で 1 グループ、つまり総計です。

```sql
SELECT u.name,
       CASE GROUPING(u.name, o.item)       -- 外れた列を 2 進数のビットで表す
         WHEN 1 THEN '小計'
         WHEN 3 THEN '総計'
         ELSE o.item
       END AS item,
       SUM(o.price) AS total
FROM orders AS o
JOIN users AS u ON u.id = o.user_id
GROUP BY GROUPING SETS ((u.name, o.item), (u.name), ())
ORDER BY u.name, GROUPING(o.item), o.item;
-- Alice | Cable    |  1500
-- Alice | Keyboard | 12000
-- Alice | Mouse    |  4000
-- Alice | 小計     | 17500
-- Bob   | Monitor  | 38000
-- Bob   | 小計     | 38000
-- Carol | Mouse    |  4000
-- Carol | 小計     |  4000
-- NULL  | 総計     | 59500
```

集計から外れた列は NULL になります。元のデータにある NULL と区別できないので、`COALESCE` ではなく `GROUPING` で判定します。この 3 段の組は `ROLLUP (u.name, o.item)` とも書けます。全組み合わせがほしいときは `CUBE` です。標準 SQL の機能ですが、SQLite にはありません。

### 入れ子の JSON を 1 回で組み立てる

> ユーザーと注文の一覧を、画面がそのまま使える入れ子の形で受け取れる。

JOIN の結果は平らな表なので、1 対多の関係では親の行がくり返されます。`json_agg` は複数行を 1 つの JSON 配列に畳むので、親 1 行に子の配列を付けて返せます。

```sql
SELECT json_build_object(
         'name', u.name,
         'orders', (
           SELECT COALESCE(
                    json_agg(json_build_object('item', o.item, 'price', o.price)
                             ORDER BY o.id),
                    '[]')
           FROM orders AS o
           WHERE o.user_id = u.id
         )
       ) AS doc
FROM users AS u
WHERE u.id IN (3, 4)
ORDER BY u.id;
-- {"name" : "Carol", "orders" : [{"item" : "Mouse", "price" : 4000}]}
-- {"name" : "Dave", "orders" : []}
```

注文のない Dave で `COALESCE` を外すと、`[]` ではなく `null` が入ります。0 行に対する集約は NULL を返すためです。

逆向きもできます。`jsonb_to_recordset` は JSON の配列を、列名と型を付けた表に変えます。

```sql
BEGIN;
INSERT INTO orders (id, user_id, item, price, ordered_at)
SELECT 10 + x.no, 4, x.item, x.price, DATE '2026-12-20'
FROM jsonb_to_recordset(
  '[{"no": 1, "item": "Desk", "price": 21000}, {"no": 2, "item": "Lamp"}]'
) AS x (no INTEGER, item TEXT, price INTEGER)
WHERE x.price IS NOT NULL
RETURNING id, item, price;
-- 11 | Desk | 21000（Lamp は price がないので NULL になり、除かれた）
ROLLBACK;   -- 例なので元に戻す
```

ここで使った関数は PostgreSQL のものです。SQLite では `json_group_array` と `json_each` が同じ役をします。JSON に畳むのは最後の出力だけにします。途中で畳むと、結合や集計のために表へ戻す手間がかかります。

## 小さな実装例

### アクセスログを訪問単位に区切る

> 操作が 30 分以上空いたら別の訪問とみなし、訪問ごとの滞在時間と購入の有無を出す。

「前の行からの間隔」で区切りに 1 を立て、その 1 を累計すると、累計がそのまま訪問の番号になります。`sessions.sql` に保存し、`psql -d shop -f sessions.sql` で実行します。

```sql
CREATE TEMP TABLE access_log (user_id INTEGER, at TIMESTAMP, path TEXT);
INSERT INTO access_log VALUES
  (1, '2026-12-01 09:00', '/'),
  (1, '2026-12-01 09:04', '/items/7'),
  (1, '2026-12-01 09:10', '/cart'),
  (1, '2026-12-01 13:00', '/cart'),
  (1, '2026-12-01 13:02', '/done'),
  (2, '2026-12-01 09:05', '/'),
  (2, '2026-12-01 09:36', '/items/3');

WITH marked AS (
  SELECT *,
         CASE WHEN at - LAG(at) OVER w < INTERVAL '30 minutes'
              THEN 0 ELSE 1 END AS is_start
  FROM access_log
  WINDOW w AS (PARTITION BY user_id ORDER BY at)
), numbered AS (
  SELECT *,
         SUM(is_start) OVER (PARTITION BY user_id ORDER BY at) AS visit
  FROM marked
)
SELECT user_id, visit,
       MIN(at)                             AS started_at,
       MAX(at) - MIN(at)                   AS stayed,
       STRING_AGG(path, ' > ' ORDER BY at) AS route,
       BOOL_OR(path = '/done')             AS bought
FROM numbered
GROUP BY user_id, visit
ORDER BY user_id, visit;
-- 1 | 1 | 2026-12-01 09:00:00 | 00:10:00 | / > /items/7 > /cart | f
-- 1 | 2 | 2026-12-01 13:00:00 | 00:02:00 | /cart > /done        | t
-- 2 | 1 | 2026-12-01 09:05:00 | 00:00:00 | /                    | f
-- 2 | 2 | 2026-12-01 09:36:00 | 00:00:00 | /items/3             | f
```

最初の行は `LAG` が NULL になり、比較が「不明」になるので `ELSE 1` に落ちます。先頭だけを特別扱いする条件は要りません。

### 部品表を展開して買い足す数を出す

> 自転車 10 台に必要な部品を末端まで数え、在庫を差し引いて買う数を出す。

部品表は「親 1 個に子が何個いるか」だけを持ちます。再帰のたびに個数を掛け、末端の部品で合計します。`bom.sql` に保存し、`psql -d shop -f bom.sql` で実行します。

```sql
CREATE TEMP TABLE bom (parent TEXT, child TEXT, qty INTEGER NOT NULL);
CREATE TEMP TABLE stock (part TEXT PRIMARY KEY, on_hand INTEGER NOT NULL);
INSERT INTO bom VALUES
  ('自転車', '車輪', 2), ('自転車', 'フレーム', 1), ('自転車', 'ねじ', 6),
  ('自転車', 'サドル', 1),
  ('車輪', 'スポーク', 32), ('車輪', 'ねじ', 4);
INSERT INTO stock VALUES ('フレーム', 12), ('スポーク', 100), ('ねじ', 50);

WITH RECURSIVE needed (part, qty) AS (
  SELECT '自転車', 10
  UNION ALL
  SELECT b.child, n.qty * b.qty
  FROM needed AS n
  JOIN bom AS b ON b.parent = n.part
) CYCLE part SET is_cycle USING path
SELECT n.part, SUM(n.qty) AS need, COALESCE(s.on_hand, 0) AS on_hand,
       GREATEST(SUM(n.qty) - COALESCE(s.on_hand, 0), 0) AS buy
FROM needed AS n
LEFT JOIN stock AS s ON s.part = n.part   -- 在庫の行がない部品も残す
WHERE NOT n.is_cycle
  AND NOT EXISTS (SELECT 1 FROM bom WHERE parent = n.part)   -- 末端の部品だけ
GROUP BY n.part, s.on_hand
ORDER BY buy DESC;
-- スポーク | 640 | 100 | 540
-- ねじ     | 140 |  50 |  90
-- サドル   |  10 |   0 |  10（在庫の行がない）
-- フレーム |  10 |  12 |   0
```

ねじは自転車に直接 60 個、車輪を通して 80 個と 2 つの経路で現れ、最後の `SUM` で合流します。`CYCLE` は、通った部品を `path` に記録し、同じ部品に戻ったら打ち切る指定です（PostgreSQL 14 以降）。これがないと、部品表に輪が 1 つ紛れただけで問い合わせが終わらなくなります。

### 会議室の二重予約を制約だけで防ぐ

> 時間帯が重なる予約をデータベースが拒み、空いている時間帯も問い合わせで出す。

「重なる予約がないか調べてから追加する」アプリのコードは、2 人が同時に調べると両方通ります。PostgreSQL の `EXCLUDE` 制約は、「同じ部屋、かつ時間帯が重なる」行の組をテーブルに存在させません。`booking.sql` に保存し、`psql -d shop -f booking.sql` で実行します。

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;   -- 部屋名の = を制約で使うため
CREATE TEMP TABLE bookings (
  room   TEXT    NOT NULL,
  during TSRANGE NOT NULL,
  EXCLUDE USING gist (room WITH =, during WITH &&)   -- && は「重なる」
);

INSERT INTO bookings VALUES
  ('A', '[2026-12-01 10:00, 2026-12-01 11:30)'),
  ('A', '[2026-12-01 11:30, 2026-12-01 12:00)'),   -- 終わりと始まりが接するのは可
  ('B', '[2026-12-01 10:00, 2026-12-01 18:00)'),
  ('A', '[2026-12-01 15:00, 2026-12-01 16:00)');

INSERT INTO bookings VALUES ('A', '[2026-12-01 11:00, 2026-12-01 12:30)');
-- ERROR:  conflicting key value violates exclusion constraint "bookings_room_during_excl"

-- 部屋 A の 9 時から 18 時までの空き（営業時間から予約済みを引く）
SELECT to_char(lower(gap), 'HH24:MI') AS from_time,
       to_char(upper(gap), 'HH24:MI') AS to_time
FROM (
  SELECT unnest(
           tsmultirange(tsrange('2026-12-01 09:00', '2026-12-01 18:00'))
             - COALESCE(range_agg(during), '{}')   -- 予約 0 件でも引けるようにする
         ) AS gap
  FROM bookings
  WHERE room = 'A'
) AS free
ORDER BY gap;
-- 09:00 | 10:00
-- 12:00 | 15:00
-- 16:00 | 18:00
```

`TSRANGE` は時刻の範囲を 1 つの値にした型で、`[` は端を含み、`)` は含みません。`range_agg` は複数の範囲を 1 つの多重範囲にまとめ、多重範囲どうしは `-` で引き算できます（PostgreSQL 14 以降）。タイムゾーンをまたぐ予約には `TSTZRANGE` を使います。

## ライブラリと組み合わせる

### psycopg で Python から動かす

> 値を型のまま渡し、複数のワーカーが取り合わないジョブキューを作れる。

```sh
pip install "psycopg[binary]"
```

psycopg 3 は [PostgreSQL](/entries/postgresql/) 用のドライバー（接続と値の受け渡しを担う部品）です。SQL はそのまま書き、値の場所だけを `%s` にします。

```python
import psycopg
from psycopg.rows import dict_row

with psycopg.connect("dbname=shop", row_factory=dict_row) as conn:
    ids = [1, 3]
    rows = conn.execute(
        "SELECT item, ordered_at FROM orders WHERE user_id = ANY(%s) AND price >= %s ORDER BY id",
        (ids, 4000),
    ).fetchall()
    print(rows[0])   # {'item': 'Keyboard', 'ordered_at': datetime.date(2026, 11, 3)}

    try:
        conn.execute("SELECT * FROM orders WHERE user_id IN %s", (ids,))
    except psycopg.errors.SyntaxError as e:
        print(e.diag.message_primary)   # syntax error at or near "$1"
```

`%s` は文字の置き換えではなく、1 つの値として SQL と別に送られます。`IN (1, 3)` は値ではなく文法なので当てはめられません。個数が変わる条件は、配列を 1 つ渡して `= ANY(%s)` と書きます。

次は、待ち行列から仕事を 1 件ずつ取り出すワーカーです。`FOR UPDATE SKIP LOCKED` は、選んだ行にロックをかけ、ほかの接続がロック中の行は待たずに飛ばします。

```python
import psycopg

TAKE = """
DELETE FROM jobs WHERE id = (
  SELECT id FROM jobs ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED
) RETURNING id, task
"""

with psycopg.connect("dbname=shop") as a, psycopg.connect("dbname=shop") as b:
    a.execute("CREATE TABLE jobs (id INTEGER PRIMARY KEY, task TEXT)")
    a.execute("INSERT INTO jobs VALUES (1, 'メール送信'), (2, '請求書作成')")
    a.commit()

    print("a:", a.execute(TAKE).fetchone())   # a: (1, 'メール送信')
    print("b:", b.execute(TAKE).fetchone())   # b: (2, '請求書作成')  a を待たない
    a.rollback()                              # a が失敗した
    print("b:", b.execute(TAKE).fetchone())   # b: (1, 'メール送信')  仕事 1 は列に戻っている
    b.execute("DROP TABLE jobs")
```

psql と違い、psycopg は最初の文で自動的にトランザクションを始めます。`with` を抜けると確定し、例外が出ると取り消します。

### SQLAlchemy で条件を部品にする

> 検索条件を後から足せる問い合わせを組み立て、出来上がった SQL も表示して確かめられる。

```sh
pip install sqlalchemy "psycopg[binary]"
```

SQL の文字列は、条件が増えるたびに `AND` やかっこの位置を気にして継ぎ足すことになります。[SQLAlchemy](/entries/sqlalchemy/) 2 では、問い合わせが Python のオブジェクトになります。

```python
from sqlalchemy import ForeignKey, create_engine, event, func, select
from sqlalchemy.orm import (
    DeclarativeBase, Mapped, Session, mapped_column, relationship, selectinload,
)

class Base(DeclarativeBase): ...

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    orders: Mapped[list["Order"]] = relationship()

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    price: Mapped[int]

def ranking(min_total: int | None = None):
    total = func.sum(Order.price)
    stmt = select(User.name, total).join(User.orders).group_by(User.id, User.name)
    if min_total is not None:
        stmt = stmt.having(total >= min_total)
    return stmt.order_by(total.desc())

print(ranking(10000))
# SELECT users.name, sum(orders.price) AS sum_1
# FROM users JOIN orders ON users.id = orders.user_id GROUP BY users.id, users.name
# HAVING sum(orders.price) >= :sum_2 ORDER BY sum(orders.price) DESC

engine = create_engine("postgresql+psycopg:///shop")
with Session(engine) as s:
    print(s.execute(ranking(10000)).all())   # [('Bob', 38000), ('Alice', 17500)]
```

`user.orders` のような関連は、触れた時点で SQL が飛びます。ループの中で触れると、ユーザーの数だけ問い合わせが増えます（N+1 問題）。上のファイルに続けて数えます。

```python
count = 0

@event.listens_for(engine, "before_cursor_execute")
def on_sql(*args):
    global count
    count += 1

for options in ([], [selectinload(User.orders)]):
    count = 0
    with Session(engine) as s:
        for user in s.scalars(select(User).options(*options)):
            len(user.orders)
    print(count)   # 1 回目は 5、2 回目は 2
```

1 回目は「ユーザー一覧 + 4 人分の注文」で 5 回です。`selectinload` を付けると、4 人分の注文を 1 回でまとめて取ります。条件が動的に変わる検索には式の組み立てが、形の決まった集計レポートには SQL の文字列をそのまま渡す `text()` が合います。

### Drizzle ORM で結果に型を付ける

> SQL とほぼ同じ形のまま TypeScript で書き、結果の列に型が付く。

```sh
npm install drizzle-orm pg
npm install -D tsx @types/pg
```

[Drizzle ORM](/entries/drizzle-orm/) は、テーブル定義を TypeScript に写し、`select` に並べた列から結果の型を導きます。`report.mts` に保存し、`npx tsx report.mts` で実行します。

```ts
import { desc, eq, sql, sum } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { integer, pgTable, text } from 'drizzle-orm/pg-core';

const users = pgTable('users', { id: integer().primaryKey(), name: text().notNull() });
const orders = pgTable('orders', {
  id: integer().primaryKey(),
  userId: integer('user_id').notNull(),
  price: integer().notNull(),
});

const db = drizzle({ connection: { database: 'shop' } });

const rows = await db
  .select({
    name: users.name,
    total: sql<number>`sum(${orders.price})`,
    fixed: sum(orders.price).mapWith(Number),
  })
  .from(users)
  .innerJoin(orders, eq(orders.userId, users.id))
  .groupBy(users.id, users.name)
  .orderBy(desc(sum(orders.price)));

console.log(rows);
// [
//   { name: 'Bob', total: '38000', fixed: 38000 },
//   { name: 'Alice', total: '17500', fixed: 17500 },
//   { name: 'Carol', total: '4000', fixed: 4000 }
// ]
await db.$client.end();
```

型の上では `total` も `fixed` も `number` ですが、`total` の中身は文字列です。PostgreSQL の `SUM(integer)` は 64 ビット整数を返し、ドライバーの pg はそれを桁落ちしないよう文字列で渡します。`sql<number>` は型を言い張るだけで、値を変換しません。変換するのは `mapWith` です。列名の書き間違いはコンパイル時に見つかりますが、`sql` の中に書いた SQL は検査されません。

### DuckDB で CSV に直接問い合わせる

> テーブルを作らず、ファイル名を FROM に書くだけで集計を始められる。

```sh
pip install duckdb
psql -d shop -c "\copy orders TO 'orders.csv' CSV HEADER"
```

[DuckDB](/entries/duckdb/) は、アプリの中で動く分析向けのデータベースです。列の名前と型は CSV から推測されます。

```python
import duckdb

print(duckdb.sql("""
    SELECT user_id, item, price
    FROM 'orders.csv'
    QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY price DESC) = 1
    ORDER BY user_id
""").fetchall())
# [(1, 'Keyboard', 12000), (2, 'Monitor', 38000), (3, 'Mouse', 4000)]

monthly = duckdb.sql("""
    FROM 'orders.csv'
    SELECT strftime(ordered_at, '%Y-%m') AS month, item, sum(price) AS total
    GROUP BY ALL
""")
best = "FROM monthly SELECT month, max_by(item, total) GROUP BY ALL ORDER BY month"
print(duckdb.sql(best).fetchall())
# [('2026-11', 'Monitor'), ('2026-12', 'Mouse')]
```

`QUALIFY` はウィンドウ関数の結果で行を絞る句です。`WHERE` はウィンドウ関数より先に評価されるため、PostgreSQL では `WITH` やサブクエリで一段包む必要があります。`GROUP BY ALL` は、集約していない列をすべてグループの列にします。`FROM` から書き始める形や、Python の変数 `monthly` を表の名前として使えるのも DuckDB の拡張で、PostgreSQL へは持っていけません。集計と調べものに使い、多くの利用者が同時に書き込むアプリのデータは PostgreSQL などに置きます。
