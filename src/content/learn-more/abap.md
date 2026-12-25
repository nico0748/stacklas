---
can:
  - { text: 期限の近いロットから順に注文へ在庫を割り当て、足りない数まで出せる, see: 期限の近いロットから在庫を引き当てる }
  - { text: 外部の Web API を呼び、得意先マスタの住所の間違いを見つけられる, see: 郵便番号 API で得意先の住所を確かめる }
  - { text: 表の結合と集計を、型を確かめられる文としてデータベースに任せられる, see: ABAP SQL に集計まで任せる }
  - { text: 入力のルールを 1 か所に書いて、画面と API とプログラムのどれから来ても効かせられる, see: RAP で業務ルールを 1 か所に置く }
  - { text: データベースを読む処理を、本物の表に触れずにテストできる, see: ABAP Unit で表を差し替えてテストする }
checked: SAP のシステムではなく、オープンソースの abaplint transpiler 2.15.6 と open-abap-core で JavaScript に変換し、Node.js 22.24 と SQLite で実行。HTTP の節は、SAP の通信クラスと API を手元の代用品に替えて実行。RAP の節は動かしておらず、SAP 公式のサンプル集と照らし、abaplint 2.120 で構文だけを検査
note: CLASS から始まらないコードは、if_oo_adt_classrun を実装したクラスの main メソッドの中に書きます。
---

## この言語ならではの書き方

### 日付を文字としても数としても扱う

> 「翌月末払い」のような期日を、日付ライブラリなしで求める。

```abap
DATA(posted) = CONV d( '20260131' ).
out->write( |{ posted+0(4) }年{ posted+4(2) }月分| ).   " 2026年01月分

DATA(due) = posted.                    " 翌月末を求める
due+6(2) = '01'.                       " 日の 2 文字だけを書き換える（1 月 1 日）
due = due + 62.                        " 62 日後は、必ず翌々月のはじめ（3 月 4 日）
due+6(2) = '01'.
due = due - 1.                         " 翌々月 1 日の前日
out->write( |{ due DATE = ISO }| ).    " 2026-02-28

out->write( |{ CONV d( posted + 30 ) DATE = ISO }| ).   " 2026-03-02（30 日後は翌月末ではない）
```

`変数+開始位置(長さ)` は、固定長の文字の一部を指す書き方です。読むだけでなく、代入の左側にも置けます。日付型 `d` の中身は `YYYYMMDD` の 8 文字なので、同じ書き方で年、月、日を取り出せます。足し算や引き算では日数に変わり、代入すると日付に戻ります。

伝票番号や勘定コードのように桁で意味が決まる値にも使います。`string` 型では読むことしかできず、長さを超えると例外になります。

```abap
DATA account TYPE c LENGTH 10 VALUE 'JP01-73200'.
out->write( |{ account(2) } { account+5 }| ).           " JP 73200
TRY.
    DATA(name) = `abc`.
    out->write( |{ name+2(5) }| ).
  CATCH cx_sy_range_out_of_bounds.
    out->write( `範囲の外です` ).                       " 範囲の外です
ENDTRY.
```

### 絞り込みの条件を表に入れて渡す

> 「A000 から B999 まで、ただし A200 は除く」を、IF を並べずにデータとして持つ。

```abap
TYPES ty_code TYPE c LENGTH 4.
DATA codes TYPE STANDARD TABLE OF ty_code WITH EMPTY KEY.
codes = VALUE #( ( 'A100' ) ( 'A200' ) ( 'B500' ) ( 'C300' ) ( 'X901' ) ).

DATA wanted TYPE RANGE OF ty_code.
wanted = VALUE #(
  ( sign = 'I' option = 'BT' low = 'A000' high = 'B999' )   " A000〜B999 を含める
  ( sign = 'I' option = 'CP' low = 'X*' )                   " X で始まるものも含める
  ( sign = 'E' option = 'EQ' low = 'A200' ) ).              " A200 は除く

LOOP AT codes INTO DATA(code) WHERE table_line IN wanted.
  out->write( code ).                      " A100、B500、X901
ENDLOOP.

CLEAR wanted.                              " 条件を 1 つも入れないと…
DELETE codes WHERE table_line IN wanted.
out->write( lines( codes ) ).              " 0（全部の行が条件に合い、消えた）
```

`TYPE RANGE OF` は、`sign`（含めるか除くか）、`option`（比べ方）、`low`、`high` の 4 列を持つ内部テーブルです。`IN` は、そこに並んだ条件をまとめて判定します。画面で利用者が選んだ条件をそのままこの表に入れ、`SELECT` の `WHERE carrier_id IN @wanted` にも渡せます。

条件が 0 件のときは「何も選ばない」ではなく「すべてに合う」です。検索画面で空欄を「指定なし」とみなすための決まりなので、`DELETE` や更新に使う前には `wanted IS NOT INITIAL` を確かめます。

### グループごとに回して小計を出す

> 明細を並べ替えたり、キーの切れ目を調べたりせずに、店ごとの見出しと合計を作る。

```abap
TYPES: BEGIN OF ty_sale,
         shop TYPE string,
         item TYPE string,
         yen  TYPE i,
       END OF ty_sale.
DATA sales TYPE STANDARD TABLE OF ty_sale WITH EMPTY KEY.
sales = VALUE #( ( shop = `東京` item = `本`   yen = 1200 )
                 ( shop = `大阪` item = `本`   yen = 900 )
                 ( shop = `東京` item = `ペン` yen = 300 ) ).

LOOP AT sales INTO DATA(sale)
     GROUP BY ( shop = sale-shop size = GROUP SIZE no = GROUP INDEX )
     INTO DATA(grp).
  DATA(total) = 0.
  LOOP AT GROUP grp INTO DATA(member).
    total += member-yen.
    out->write( |  { member-item } { member-yen }| ).
  ENDLOOP.
  out->write( |{ grp-no }. { grp-shop } { grp-size } 件 { total } 円| ).
ENDLOOP.
"   本 1200
"   ペン 300
" 1. 東京 2 件 1500 円
"   本 900
" 2. 大阪 1 件 900 円
```

外側の `LOOP` は、行ではなくグループの数だけ回ります。`GROUP BY` のかっこの中が見出しになる構造で、`GROUP SIZE` は件数、`GROUP INDEX` は何番目かです。キーには `COND` などの式も書けるので、金額の帯や年月でも分けられます。明細が要らず合計だけでよいなら、データベース側の `GROUP BY` に任せます。

`total` を `DATA total TYPE i.` と書くと、2 つ目の合計が 2400 になります。`DATA` の宣言はループの中に書いてもメソッドで 1 回きりで、値は次の周回に残ります。

```abap
DO 3 TIMES.
  DATA count TYPE i.
  count += 1.
  out->write( count ).     " 1、2、3（周回ごとに 0 へは戻らない）
ENDDO.
```

### 内部テーブルに 2 つ目のキーを付ける

> 同じ表を、注文番号でも得意先でも、全行を調べずに引けるようにする。

```abap
TYPES: BEGIN OF ty_order,
         id       TYPE i,
         customer TYPE string,
         yen      TYPE i,
       END OF ty_order.
DATA orders TYPE HASHED TABLE OF ty_order
  WITH UNIQUE KEY id
  WITH NON-UNIQUE SORTED KEY by_customer COMPONENTS customer yen.

orders = VALUE #( ( id = 3 customer = `ミナト` yen = 900 )
                  ( id = 1 customer = `アサヒ` yen = 500 )
                  ( id = 2 customer = `ミナト` yen = 200 ) ).

out->write( orders[ id = 2 ]-customer ).                    " ミナト
LOOP AT orders INTO DATA(order) USING KEY by_customer
     WHERE customer = `ミナト`.
  out->write( |{ order-id }: { order-yen }| ).              " 2: 200 / 3: 900（金額の順）
ENDLOOP.

INSERT VALUE #( id = 1 customer = `ヒカリ` yen = 700 ) INTO TABLE orders.
out->write( |{ sy-subrc } { orders[ id = 1 ]-customer }| ). " 4 アサヒ（入っていない）
```

内部テーブルは、索引を持てるデータベースの表に近いものです。型の宣言で並び方とキーを決めておくと、追加や削除のたびに索引が保たれます。2 つ目のキーは自動では選ばれないので、`USING KEY` で名前を書きます。数十行の表や、頭から順に読むだけの表には要りません。

重複しないキーと同じ値を `INSERT` しても、例外は起きません。直前の文の結果を入れるシステム変数 `sy-subrc` が 0 以外になるだけなので、すぐ後で調べます。上書きしてよいなら `MODIFY TABLE orders FROM …` を使います。

## 一歩進んだ記法

### LET と入れ子の FOR で伝票を組み立てる

> 明細の表から、小計と税込みの金額が入った入れ子のデータを 1 つの式で作る。

```abap
TYPES: BEGIN OF ty_item,
         id    TYPE i,
         name  TYPE string,
         qty   TYPE i,
         price TYPE i,
       END OF ty_item,
       BEGIN OF ty_doc,
         id    TYPE i,
         texts TYPE string_table,
         total TYPE i,
       END OF ty_doc,
       ty_docs TYPE STANDARD TABLE OF ty_doc WITH EMPTY KEY,
       ty_ids  TYPE STANDARD TABLE OF i WITH EMPTY KEY.
DATA items TYPE STANDARD TABLE OF ty_item WITH EMPTY KEY.
items = VALUE #( ( id = 1 name = `本`   qty = 2 price = 1200 )
                 ( id = 1 name = `ペン` qty = 5 price = 100 )
                 ( id = 2 name = `紙`   qty = 1 price = 400 ) ).

DATA(docs) = VALUE ty_docs(
  FOR no IN VALUE ty_ids( ( 1 ) ( 2 ) )
  LET net = REDUCE i( INIT s = 0 FOR m IN items WHERE ( id = no )
                      NEXT s = s + m-qty * m-price )
      tax = net DIV 10
  IN ( id    = no
       texts = VALUE #( FOR m IN items WHERE ( id = no ) ( |{ m-name } x{ m-qty }| ) )
       total = net + tax ) ).

LOOP AT docs INTO DATA(doc).
  DATA(text) = concat_lines_of( table = doc-texts sep = `, ` ).
  out->write( |{ doc-id }: { text } 税込 { doc-total }| ).
ENDLOOP.
" 1: 本 x2, ペン x5 税込 3190
" 2: 紙 x1 税込 440
```

`LET … IN` は、式の中だけで使える変数を置きます。ここでは `FOR` が 1 件進むたびに `net` と `tax` を計算し直し、行の複数の項目で使っています。行の項目に内部テーブルを持てるので、`VALUE` の中にもう 1 つ `VALUE #( FOR … )` を書くと入れ子のデータになります。`FOR` の `WHERE` はかっこで囲みます。

`REDUCE` を含む式が 3 段以上になるなら、`LOOP` に戻すほうが読みやすく、デバッガで途中の値も見られます。

`VALUE` は、代入先に元からあった行を捨てて作り直します。残したまま足すときは `BASE` を書きます。

```abap
DATA(tags) = VALUE string_table( ( `sap` ) ( `erp` ) ).
tags = VALUE #( BASE tags ( `cloud` ) ).
out->write( lines( tags ) ).               " 3
tags = VALUE #( ( `abap` ) ).
out->write( lines( tags ) ).               " 1（前の 3 行は消えた）
```

### 項目名を実行時に決めて読み書きする

> CSV の見出しと同じ名前の項目へ、列の並びに関係なく値を入れる。

```abap
TYPES: BEGIN OF ty_staff,
         name  TYPE string,
         hired TYPE d,
         pay   TYPE p LENGTH 8 DECIMALS 2,
       END OF ty_staff.
DATA staff TYPE STANDARD TABLE OF ty_staff WITH EMPTY KEY.
DATA(csv) = |pay,name,memo\n320000.5,佐藤,新任\n280000,鈴木,異動|.

SPLIT csv AT |\n| INTO TABLE DATA(rows).
SPLIT rows[ 1 ] AT `,` INTO TABLE DATA(columns).
LOOP AT rows INTO DATA(row) FROM 2.
  SPLIT row AT `,` INTO TABLE DATA(cells).
  APPEND INITIAL LINE TO staff ASSIGNING FIELD-SYMBOL(<new>).
  LOOP AT columns INTO DATA(column).
    DATA(no) = sy-tabix.                            " いま何列目か
    ASSIGN COMPONENT column OF STRUCTURE <new> TO FIELD-SYMBOL(<cell>).
    IF sy-subrc = 0.                                " memo という項目はないので 4 になる
      <cell> = cells[ no ].
    ENDIF.
  ENDLOOP.
ENDLOOP.

out->write( |{ staff[ 1 ]-name } { staff[ 1 ]-pay }| ).   " 佐藤 320000.50

DATA(type) = CAST cl_abap_structdescr(
  cl_abap_typedescr=>describe_by_data( staff[ 1 ] ) ).
LOOP AT type->components INTO DATA(part).
  out->write( |{ part-name } { part-type_kind }| ).       " NAME g / HIRED D / PAY P
ENDLOOP.
```

`<cell>` のような山かっこの名前は**フィールドシンボル**といい、値のコピーではなく、ほかの変数の置き場所そのものに付ける別名です。`ASSIGN COMPONENT` は、文字列の名前で項目を探して別名を付けます。代入のときに項目の型へ変換されるので、`320000.5` は小数 2 桁の金額になります。後半の `cl_abap_typedescr` は、変数の型を実行時に調べるクラスです。

見つからなかったとき、別名は前の項目を指したままです。`IF sy-subrc = 0` を消すと、`memo` 列の「新任」が直前の `name` に入り、名前が書き換わります。項目名が決まっている処理には使わず、`staff[ 1 ]-name` のように書いて構文チェックに任せます。

### ABAP SQL に集計まで任せる

> 結合と条件つきの集計をデータベースで済ませ、必要な数行だけを受け取る。

SAP の練習用テーブル `/dmo/flight` と `/dmo/carrier` を使います。出力は、4 便だけを入れて実行した結果です。

```abap
TYPES: BEGIN OF ty_stat,
         name     TYPE /dmo/carrier-name,
         flights  TYPE i,
         free     TYPE i,
         sold_out TYPE i,
       END OF ty_stat.
DATA stats TYPE STANDARD TABLE OF ty_stat WITH EMPTY KEY.

SELECT FROM /dmo/flight AS f
  INNER JOIN /dmo/carrier AS c ON c~carrier_id = f~carrier_id
  FIELDS c~name,
         COUNT( * ) AS flights,
         SUM( f~seats_max - f~seats_occupied ) AS free,
         SUM( CASE WHEN f~seats_occupied = f~seats_max THEN 1 ELSE 0 END ) AS sold_out
  WHERE f~flight_date >= @( CONV d( '20260401' ) )
  GROUP BY c~name
  ORDER BY free DESCENDING
  INTO TABLE @stats.

LOOP AT stats INTO DATA(s).
  out->write( |{ s-name }: { s-flights } 便、空席 { s-free }、満席 { s-sold_out } 便| ).
ENDLOOP.
" Lufthansa: 2 便、空席 180、満席 1 便
" Japan Airlines: 1 便、空席 50、満席 0 便
```

SQL は文字列ではなく文なので、表や列の名前の間違いは構文チェックで見つかり、`@` で渡した値が SQL の一部として解釈されることもありません。`@( … )` の中には ABAP の式を書けます。列の指定には `.` ではなく `~` を使います。1 つのシステムを区切る番号（クライアント）の列は、書かなくても今の利用者のクライアントに絞られます。

古いコードには、内部テーブルに並んだキーで絞る `FOR ALL ENTRIES` が残っています。その内部テーブルが空だと、条件が丸ごと無視されます。

```abap
DATA picked TYPE STANDARD TABLE OF /dmo/carrier WITH EMPTY KEY.   " 1 社も選んでいない

SELECT carrier_id, connection_id, flight_date
  FROM /dmo/flight
  FOR ALL ENTRIES IN @picked
  WHERE carrier_id = @picked-carrier_id
  INTO TABLE @DATA(found).
out->write( lines( found ) ).              " 4（0 件ではなく全件）
```

直前で `picked IS NOT INITIAL` を確かめるか、`INNER JOIN @picked AS p ON p~carrier_id = f~carrier_id` と内部テーブルを結合する今の書き方に替えます。

## 小さな実装例

### 期限の近いロットから在庫を引き当てる

> 出荷日より期限が後のロットだけを、古い順に注文へ割り当て、不足も知らせる。

同じ品目が期限の違うロット（まとまり）に分かれている在庫を、注文の順に割り当てるプログラムです。クラス `zcl_pick_lots` として保存し、ADT で F9 を押して実行します。前半が定義、後半が実装で、1 つのファイルに続けて書きます。

```abap
CLASS zcl_pick_lots DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
    TYPES: ty_name TYPE c LENGTH 8,
           BEGIN OF ty_lot,
             item   TYPE ty_name,
             expiry TYPE d,
             lot    TYPE c LENGTH 4,
             qty    TYPE i,
           END OF ty_lot,
           ty_lots TYPE SORTED TABLE OF ty_lot WITH UNIQUE KEY item expiry lot,
           BEGIN OF ty_order,
             id   TYPE i,
             item TYPE ty_name,
             ship TYPE d,
             qty  TYPE i,
           END OF ty_order,
           ty_orders TYPE STANDARD TABLE OF ty_order WITH EMPTY KEY.
    METHODS pick
      IMPORTING order         TYPE ty_order
      CHANGING  lots          TYPE ty_lots
      RETURNING VALUE(result) TYPE string.
ENDCLASS.
```

```abap
CLASS zcl_pick_lots IMPLEMENTATION.
  METHOD pick.
    IF order-qty <= 0.                          " 負の数は在庫を増やしてしまう
      RETURN.
    ENDIF.
    DATA(rest) = order-qty.
    LOOP AT lots ASSIGNING FIELD-SYMBOL(<lot>)
         WHERE item = order-item AND expiry > order-ship AND qty > 0.
      DATA(take) = COND i( WHEN <lot>-qty < rest THEN <lot>-qty ELSE rest ).
      <lot>-qty -= take.                       " 在庫の表を直接減らす
      rest -= take.
      result &&= | { <lot>-lot }x{ take }|.
      IF rest = 0.
        RETURN.
      ENDIF.
    ENDLOOP.
    result &&= | 不足{ rest }|.
  ENDMETHOD.

  METHOD if_oo_adt_classrun~main.
    DATA(lots) = VALUE ty_lots(
      ( item = 'MILK' expiry = '20260420' lot = 'L03' qty = 50 )
      ( item = 'MILK' expiry = '20260405' lot = 'L01' qty = 20 )
      ( item = 'MILK' expiry = '20260412' lot = 'L02' qty = 30 )
      ( item = 'TOFU' expiry = '20260408' lot = 'T01' qty = 10 ) ).
    DATA(orders) = VALUE ty_orders(
      ( id = 1 item = 'MILK' ship = '20260401' qty = 35 )
      ( id = 2 item = 'MILK' ship = '20260412' qty = 40 )
      ( id = 3 item = 'TOFU' ship = '20260401' qty = 12 ) ).
    LOOP AT orders INTO DATA(order).
      out->write( |{ order-id }:{ pick( EXPORTING order = order CHANGING lots = lots ) }| ).
    ENDLOOP.
  ENDMETHOD.
ENDCLASS.
```

```text
1: L01x20 L02x15
2: L03x40
3: T01x10 不足2
```

ロットをばらばらの順に入れても、`SORTED` の表は品目、期限、ロットの順に並ぶので、頭から取るだけで期限の近い順になります。`WHERE item = …` はキーの先頭の項目なので、全行ではなくその品目の範囲だけを調べます。2 番の注文では、残り 15 個の L02 が出荷日に期限を迎えるため飛ばされています。

`<lot>` は表の行そのものなので、`qty` は書き換えられます。`expiry` のようなキーの項目は、並びが崩れるため書き換えられません。

### 郵便番号 API で得意先の住所を確かめる

> 外の Web API の JSON を構造に受け、マスタの住所と食い違う得意先を一覧にする。

得意先の郵便番号を公開の検索 API（zipcloud）で引き、住所の書き出しと一致するかを調べるプログラムです。クラス `zcl_check_address` として保存し、F9 で実行します。前半が定義と通信、後半が `main` メソッドです。

```abap
CLASS zcl_check_address DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
  PRIVATE SECTION.
    TYPES: BEGIN OF ty_address,
             address1 TYPE string,
             address2 TYPE string,
             address3 TYPE string,
           END OF ty_address,
           BEGIN OF ty_answer,
             message TYPE string,
             results TYPE STANDARD TABLE OF ty_address WITH EMPTY KEY,
           END OF ty_answer.
    METHODS lookup
      IMPORTING zip           TYPE string
      RETURNING VALUE(result) TYPE ty_answer
      RAISING   cx_http_dest_provider_error cx_web_http_client_error cx_web_message_error.
ENDCLASS.

CLASS zcl_check_address IMPLEMENTATION.
  METHOD lookup.
    DATA(client) = cl_web_http_client_manager=>create_by_http_destination(
      cl_http_destination_provider=>create_by_url(
        |https://zipcloud.ibsnet.co.jp/api/search?zipcode={
           escape( val = zip format = cl_abap_format=>e_uri_full ) }| ) ).
    DATA(json) = client->execute( if_web_http_client=>get )->get_text( ).
    client->close( ).
    /ui2/cl_json=>deserialize( EXPORTING json = json CHANGING data = result ).
  ENDMETHOD.
```

```abap
  METHOD if_oo_adt_classrun~main.
    TYPES: BEGIN OF ty_customer,
             name TYPE string,
             zip  TYPE string,
             addr TYPE string,
           END OF ty_customer.
    DATA customers TYPE STANDARD TABLE OF ty_customer WITH EMPTY KEY.
    customers = VALUE #(
      ( name = `山田商店` zip = `100-0001` addr = `東京都千代田区千代田1-1` )
      ( name = `青葉工業` zip = `530-0001` addr = `大阪府大阪市中央区梅田3-1` )
      ( name = `みどり堂` zip = `100-01`   addr = `東京都千代田区千代田2-1` ) ).

    LOOP AT customers INTO DATA(customer).
      TRY.
          DATA(answer) = lookup( replace( val = customer-zip sub = `-` with = `` ) ).
          DATA(hit) = VALUE #( answer-results[ 1 ] OPTIONAL ).
          DATA(expected) = hit-address1 && hit-address2 && hit-address3.
          out->write( customer-name && `: ` && COND string(
            WHEN answer-message IS NOT INITIAL THEN answer-message
            WHEN hit IS INITIAL THEN `郵便番号が見つかりません`
            WHEN find( val = customer-addr sub = expected ) = 0 THEN `一致`
            ELSE |住所が違います（{ expected }）| ) ).
        CATCH cx_http_dest_provider_error cx_web_http_client_error
              cx_web_message_error INTO DATA(error).
          out->write( error->get_text( ) ).
      ENDTRY.
    ENDLOOP.
  ENDMETHOD.
ENDCLASS.
```

同じ形の応答を返す手元のサーバーを API の代わりにして実行すると、次のようになります。3 行目は API の `message` をそのまま出したもので、実際の文言は違うことがあります。

```text
山田商店: 一致
青葉工業: 住所が違います（大阪府大阪市北区梅田）
みどり堂: パラメータ「郵便番号」の桁数が不正です。
```

`deserialize` は、JSON の名前と構造の項目名を突き合わせて値を入れます。構造にない `status` や読み仮名の `kana1` は捨てられ、`null` は初期値になります。`postalCode` のような名前の JSON を `postal_code` で受けるときは、`pretty_name = /ui2/cl_json=>pretty_mode-camel_case` を渡します。

URL に入れる値は `escape` で変換します。そのまま連結すると、`&` を含む値で別のパラメータを足されます。`create_by_url` は、認証の要らない公開 API や試し書きのためのものです。本番では、接続先と認証情報をシステム側に登録し、それを指す宛先を `cl_http_destination_provider` から取ります。

## ライブラリと組み合わせる

### RAP で業務ルールを 1 か所に置く

> 金額の検査を 1 つ書いておき、画面、API、ほかのプログラムのどれから来た登録にも通す。

RAP は ABAP Cloud に含まれる業務アプリの枠組みです。請求書の表 `zinvoice`（キーの `invoice_id` は 16 バイトの UUID）と、その上のルート CDS ビュー `ZI_Invoice` があるとします。まず、できる操作と守るルールを振る舞い定義に並べます。

```text
managed implementation in class zbp_i_invoice unique;
strict ( 2 );

define behavior for ZI_Invoice alias Invoice
persistent table zinvoice
lock master
authorization master ( global )
{
  create;
  update;
  delete;
  field ( numbering : managed, readonly ) InvoiceId;
  field ( mandatory ) CustomerId;
  validation checkAmount on save { create; field Amount; }
  mapping for zinvoice corresponding
  {
    InvoiceId  = invoice_id;
    CustomerId = customer_id;
    Amount     = amount;
  }
}
```

ABAP で書くのは、検査の中身だけです。実装クラスのローカルクラスに書きます（`strict ( 2 )` で必要になる権限確認のメソッドは省いています）。

```abap
CLASS lhc_invoice DEFINITION INHERITING FROM cl_abap_behavior_handler.
  PRIVATE SECTION.
    METHODS checkamount FOR VALIDATE ON SAVE
      IMPORTING keys FOR invoice~checkamount.
ENDCLASS.

CLASS lhc_invoice IMPLEMENTATION.
  METHOD checkamount.
    READ ENTITIES OF zi_invoice IN LOCAL MODE
      ENTITY invoice FIELDS ( amount ) WITH CORRESPONDING #( keys )
      RESULT DATA(invoices).

    LOOP AT invoices INTO DATA(invoice) WHERE amount <= 0.
      APPEND VALUE #( %tky = invoice-%tky ) TO failed-invoice.       " この件は保存しない
      APPEND VALUE #( %tky = invoice-%tky
                      %element-amount = if_abap_behv=>mk-on          " 画面で強調する入力欄
                      %msg = new_message_with_text(
                        severity = if_abap_behv_message=>severity-error
                        text     = '金額は 1 以上にしてください' ) ) TO reported-invoice.
    ENDLOOP.
  ENDMETHOD.
ENDCLASS.
```

プログラムから登録するときは、表への `INSERT` ではなく EML という文を使います。

```abap
MODIFY ENTITIES OF zi_invoice
  ENTITY invoice
  CREATE FIELDS ( customerid amount )
  WITH VALUE #( ( %cid = 'NEW1' customerid = 'C001' amount = 0 ) )
  FAILED DATA(failed)
  REPORTED DATA(reported).

COMMIT ENTITIES
  RESPONSE OF zi_invoice
  FAILED DATA(commit_failed)
  REPORTED DATA(commit_reported).
IF sy-subrc <> 0.
  LOOP AT commit_reported-invoice INTO DATA(line).
    out->write( line-%msg->if_message~get_text( ) ).
  ENDLOOP.
ENDIF.
```

素の `INSERT zinvoice FROM @row` なら、金額が 0 でもそのまま入り、検査や番号付け、ロックは呼ぶ側が毎回書きます。RAP ではそれらを枠組みが受け持ち、画面用の OData サービスから来た登録も同じ `checkamount` を通ります。

`MODIFY ENTITIES` の時点では、変更はメモリにあるだけです。`on save` の検査は `COMMIT ENTITIES` で動くので、エラーは `failed` ではなく `commit_failed` に入ります。

### ABAP Unit で表を差し替えてテストする

> `SELECT` を含むメソッドを、本物のデータに左右されず、書き換えもせずに確かめる。

ABAP Unit は ABAP に同梱されています。テストするのは、指定日に満席の便がある航空会社を返すクラスです（`/dmo/flight` は SAP の練習用テーブル）。

```abap
CLASS zcl_full_flights DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    TYPES ty_carriers TYPE STANDARD TABLE OF /dmo/flight-carrier_id WITH EMPTY KEY.
    METHODS carriers_on
      IMPORTING day           TYPE d
      RETURNING VALUE(result) TYPE ty_carriers.
ENDCLASS.

CLASS zcl_full_flights IMPLEMENTATION.
  METHOD carriers_on.
    SELECT DISTINCT carrier_id
      FROM /dmo/flight AS f
      WHERE flight_date = @day AND seats_occupied = f~seats_max
      ORDER BY carrier_id
      INTO TABLE @result.
  ENDMETHOD.
ENDCLASS.
```

テストは別のファイルではなく、同じクラスの「Test Classes」タブに書き、Ctrl + Shift + F10 で実行します。

```abap
CLASS ltc_full_flights DEFINITION FINAL FOR TESTING
  RISK LEVEL HARMLESS DURATION SHORT.
  PRIVATE SECTION.
    CLASS-DATA db TYPE REF TO if_osql_test_environment.
    CLASS-METHODS class_setup.
    CLASS-METHODS class_teardown.
    METHODS lists_only_full_flights FOR TESTING.
ENDCLASS.

CLASS ltc_full_flights IMPLEMENTATION.
  METHOD class_setup.
    db = cl_osql_test_environment=>create( VALUE #( ( '/DMO/FLIGHT' ) ) ).
  ENDMETHOD.
  METHOD class_teardown.
    db->destroy( ).
  ENDMETHOD.

  METHOD lists_only_full_flights.
    DATA flights TYPE STANDARD TABLE OF /dmo/flight WITH EMPTY KEY.
    flights = VALUE #( flight_date = '20260401' seats_max = 200
                       ( carrier_id = 'LH' seats_occupied = 200 )
                       ( carrier_id = 'JL' seats_occupied = 199 ) ).
    db->insert_test_data( flights ).

    cl_abap_unit_assert=>assert_equals(
      act = NEW zcl_full_flights( )->carriers_on( '20260401' )
      exp = VALUE zcl_full_flights=>ty_carriers( ( 'LH' ) ) ).
  ENDMETHOD.
ENDCLASS.
```

`cl_osql_test_environment` を作ると、`destroy` を呼ぶまで、クラスの中の `SELECT` は `/dmo/flight` と同じ形の空の表へ向きます。テストされる側のコードは 1 行も変えません。これを使わない場合は、読み出しをインターフェースの後ろに分け、テストでは偽物のクラスを渡します。

`class_setup` と `class_teardown` は全体で 1 回ずつ、`setup` は 1 件ごとに呼ばれる決まった名前のメソッドです。テストを増やすときは `setup` に `db->clear_doubles( )` を書き、前のテストの行を消します。`FOR TESTING` の付いたクラスは本番の処理からは呼べず、`RISK LEVEL` と `DURATION` は、許されていない危険度や長すぎるテストをシステム側で止める目印になります。
