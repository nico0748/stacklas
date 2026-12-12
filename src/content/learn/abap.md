---
intro: SAP の業務システムで使われる ABAP の基本文法を、上から順に読めるようにまとめています。ABAP のコードは SAP のアプリケーションサーバー上で動くため、手元で動かすには SAP BTP ABAP 環境（無料のトライアルあり）などのシステムと、Eclipse の ABAP Development Tools（ADT）か VS Code の ABAP 拡張が必要です。ここでは今の標準である ABAP Cloud の書き方（クラスとコンストラクタ式）を中心にしています。簡単なコードは、オープンソースの ABAP→JavaScript 変換ツール abaplint transpiler のプレイグラウンドでも試せます（SAP 公式ではなく、データベースや多くの標準クラスは使えません）。
requires: SAP BTP ABAP 環境、または ABAP Platform 2022 以降（S/4HANA 2022 以降。最新は ABAP Platform 2025）
playground: https://transpiler.abaplint.org/
resources:
  - { label: ABAP キーワードドキュメント（公式）, url: https://help.sap.com/doc/abapdocu_latest_index_htm/latest/en-US/index.htm }
  - { label: SAP Developers の ABAP 開発ページ（チュートリアルへの入口）, url: https://developers.sap.com/topics/abap-platform.html }
  - { label: ABAP Cheat Sheets（SAP 公式のサンプル集）, url: https://github.com/SAP-samples/abap-cheat-sheets }
  - { label: Clean ABAP（SAP のスタイルガイド・日本語訳）, url: https://github.com/SAP/styleguides/blob/main/clean-abap/CleanABAP_ja.md }
---

### はじめの一歩

ABAP Cloud では、インターフェース `if_oo_adt_classrun` を実装したクラスを作り、ADT で **F9** を押すと `main` メソッドが実行されて、結果がコンソールに表示されます。

```abap
CLASS zcl_hello DEFINITION PUBLIC FINAL CREATE PUBLIC.
  PUBLIC SECTION.
    INTERFACES if_oo_adt_classrun.
ENDCLASS.

CLASS zcl_hello IMPLEMENTATION.
  METHOD if_oo_adt_classrun~main.
    DATA(name) = `ABAP`.
    out->write( |Hello, { name }!| ).   " Hello, ABAP!
  ENDMETHOD.
ENDCLASS.
```

文は**ピリオド**で終わり、キーワードの大文字・小文字は区別されません（大文字で書く慣習が残っています）。行全体のコメントは行頭の `*`、行の途中からのコメントは `"` です。以降の例は、特に断りがなければ `main` メソッドの中に書くコードです。

従来の ABAP（オンプレミスの SAP GUI 環境）では、`REPORT` で始まるプログラムを SE38 などで作り、`WRITE` で画面に出力する書き方も使われます。

```abap
REPORT zhello.

WRITE / 'Hello, World!'.
```

### データ型と変数

変数は `DATA` で宣言します。`DATA(変数)` と書くと、右辺から型を決めるインライン宣言になります。

```abap
DATA count TYPE i VALUE 3.            " 整数
DATA price TYPE p LENGTH 8 DECIMALS 2 VALUE '1.50'.  " 固定小数点（金額向け）
DATA title TYPE string VALUE `Stacklas`.             " 可変長の文字列
DATA code  TYPE c LENGTH 4 VALUE 'AB'.               " 固定長の文字列
CONSTANTS max_size TYPE i VALUE 100.

DATA(total) = count * 2.              " インライン宣言（型は i）
out->write( total ).                  " 6
out->write( price * 3 ).              " 4.50
out->write( |[{ code }]| ).           " [AB]（固定長は末尾の空白が落ちる）
```

整数どうしの `/` は**四捨五入**した結果になります。切り捨ては `DIV`、余りは `MOD` です。

```abap
DATA(a) = 7.
out->write( CONV i( a / 2 ) ).        " 4（3.5 を四捨五入）
out->write( a DIV 2 ).                " 3
out->write( a MOD 2 ).                " 1
out->write( ipow( base = 2 exp = 10 ) ).  " 1024
out->write( CONV decfloat34( a / 2 ) ).   " 3.5
```

`IS INITIAL` は「初期値（0 や空文字列）のまま」かを調べます。真偽値は型 `abap_bool` で、真は `abap_true`（`'X'`）、偽は `abap_false`（空白）です。

```abap
DATA name TYPE string.
IF name IS INITIAL.
  out->write( `name は空` ).          " name は空
ENDIF.
DATA(ok) = xsdbool( 1 < 2 ).          " 条件を abap_bool に変換
out->write( |ok = { ok }| ).          " ok = X
```

### 文字列

文字列リテラルは、バッククォート `` `...` `` が `string` 型、シングルクォート `'...'` が固定長の `c` 型です。`|...|` の**文字列テンプレート**では `{ }` の中に式を埋め込めます。

```abap
DATA(lang) = `abap`.
out->write( |{ to_upper( lang ) } は { strlen( lang ) } 文字| ).  " ABAP は 4 文字
out->write( `ab` && `cd` ).                                       " abcd
out->write( |{ 42 WIDTH = 6 ALIGN = RIGHT PAD = '0' }| ).         " 000042
out->write( substring( val = lang off = 1 len = 2 ) ).            " ba
out->write( replace( val = lang sub = `a` with = `A` occ = 0 ) ). " AbAp（occ = 0 ですべて置換）
out->write( condense( `  a   b  ` ) ).                           " a b
out->write( find( val = lang sub = `ap` ) ).                      " 2（見つからなければ -1）

SPLIT `a,b,c` AT `,` INTO TABLE DATA(parts).
out->write( lines( parts ) ).                                     " 3
out->write( concat_lines_of( table = parts sep = `-` ) ).         " a-b-c
```

### 条件分岐

`IF` / `ELSEIF` / `ELSE` / `ENDIF` で書きます。値によって分けるなら `CASE`、値を返す条件式なら `COND` と `SWITCH` を使います。

```abap
DATA(score) = 72.
IF score >= 80.
  out->write( `A` ).
ELSEIF score >= 60.
  out->write( `B` ).                  " B
ELSE.
  out->write( `C` ).
ENDIF.

DATA(result) = COND string( WHEN score >= 60 THEN `合格` ELSE `不合格` ).
out->write( result ).                 " 合格

DATA(day) = `SUN`.
CASE day.
  WHEN `SAT` OR `SUN`.
    out->write( `週末` ).             " 週末
  WHEN OTHERS.
    out->write( `平日` ).
ENDCASE.

out->write( SWITCH string( day WHEN `MON` THEN `週のはじめ` ELSE `その他` ) ).  " その他
```

比較演算子は `=` `<>` `<` `>` `<=` `>=` のほか、`EQ` `NE` `LT` などの英字の書き方もあります。論理演算子は `AND` / `OR` / `NOT` です。

### ループ

回数を決めて繰り返すなら `DO`、条件で繰り返すなら `WHILE` を使います。ループの回数はシステム変数 `sy-index` に入ります。

```abap
DATA(sum) = 0.
DO 5 TIMES.
  sum = sum + sy-index.               " 1 + 2 + 3 + 4 + 5
ENDDO.
out->write( sum ).                    " 15

DATA(n) = 0.
WHILE n < 10.
  n = n + 3.
  IF n = 6.
    CONTINUE.                         " 次の周回へ
  ENDIF.
  out->write( n ).                    " 3, 9, 12 を 1 行ずつ
ENDWHILE.
```

ループを途中で抜けるには `EXIT` を使います。内部テーブル（配列にあたるもの）の各行を回すには、次の節の `LOOP AT` を使います。

### 構造と内部テーブル

複数の項目をまとめた型は `TYPES BEGIN OF ... END OF` で定義し（構造）、その行を並べた表が**内部テーブル**です。ABAP ではデータベースの行を読み込んで加工するときに、内部テーブルを常に使います。

```abap
TYPES: BEGIN OF ty_item,
         name  TYPE string,
         price TYPE i,
       END OF ty_item,
       ty_items TYPE STANDARD TABLE OF ty_item WITH EMPTY KEY.

DATA(items) = VALUE ty_items(
  ( name = `apple`  price = 120 )
  ( name = `banana` price = 80 )
  ( name = `cherry` price = 300 ) ).

APPEND VALUE #( name = `melon` price = 500 ) TO items.   " 行を追加
out->write( lines( items ) ).                            " 4

LOOP AT items INTO DATA(item) WHERE price >= 100.
  out->write( |{ item-name }: { item-price }| ).         " apple: 120 / cherry: 300 / melon: 500
ENDLOOP.

SORT items BY price DESCENDING.
out->write( items[ 1 ]-name ).                           " melon（添字は 1 から）
```

行を探すにはテーブル式 `itab[ 条件 ]` か `READ TABLE` を使います。見つからないときテーブル式は例外 `cx_sy_itab_line_not_found` になるので、先に `line_exists` で確かめるか、`OPTIONAL` / `DEFAULT` を付けます。

```abap
IF line_exists( items[ name = `banana` ] ).
  out->write( items[ name = `banana` ]-price ).          " 80
ENDIF.
DATA(none) = VALUE #( items[ name = `kiwi` ] OPTIONAL ). " 無ければ初期値
out->write( |[{ none-name }]| ).                         " []

LOOP AT items ASSIGNING FIELD-SYMBOL(<it>).              " 行を直接書き換える
  <it>-price = <it>-price * 2.
ENDLOOP.
DELETE items WHERE price > 500.
out->write( lines( items ) ).                            " 2
```

テーブルの種類には、`STANDARD`（順番どおり）、`SORTED`（キーで常に並ぶ）、`HASHED`（キーで高速に検索）があります。

### コンストラクタ式（VALUE・FOR・REDUCE）

`VALUE` や `REDUCE` などの**コンストラクタ式**を使うと、ループを書かずに内部テーブルを作ったり集計したりできます。`#` は「左辺などから型を推論する」という意味です。

```abap
TYPES ty_ints TYPE STANDARD TABLE OF i WITH EMPTY KEY.

DATA(nums) = VALUE ty_ints( FOR i = 1 UNTIL i > 5 ( i * i ) ).
out->write( concat_lines_of( table = VALUE string_table( FOR x IN nums ( |{ x }| ) ) sep = `,` ) ).
" 1,4,9,16,25

DATA(total) = REDUCE i( INIT s = 0 FOR x IN nums NEXT s = s + x ).
out->write( total ).                                     " 55

DATA(big) = VALUE ty_ints( FOR x IN nums WHERE ( table_line > 10 ) ( x ) ).
out->write( lines( big ) ).                              " 2（16 と 25）

DATA(num) = CONV i( `42` ).                              " 文字列から整数へ変換
out->write( num + 1 ).                                   " 43
out->write( |{ num }| && `!` ).                          " 42!（数値を文字列にするならテンプレートで）
```

構造どうしで同じ名前の項目をコピーする `CORRESPONDING`、条件で行を絞る `FILTER`（ソート済み・ハッシュのキーが必要）もよく使います。

### クラスとメソッド

ABAP Cloud ではクラスが基本の単位です。`DEFINITION` で公開範囲とメソッドの引数を、`IMPLEMENTATION` で処理を書きます。引数は `IMPORTING`（入力）と `RETURNING`（戻り値）で宣言します。

```abap
CLASS lcl_account DEFINITION.
  PUBLIC SECTION.
    METHODS constructor IMPORTING owner TYPE string.
    METHODS deposit IMPORTING amount TYPE i.
    METHODS balance RETURNING VALUE(result) TYPE i.
    CLASS-METHODS create IMPORTING owner TYPE string
                         RETURNING VALUE(result) TYPE REF TO lcl_account.
  PRIVATE SECTION.
    DATA owner TYPE string.
    DATA amount TYPE i.
ENDCLASS.

CLASS lcl_account IMPLEMENTATION.
  METHOD constructor.
    me->owner = owner.
  ENDMETHOD.
  METHOD deposit.
    me->amount = me->amount + amount.
  ENDMETHOD.
  METHOD balance.
    result = amount.
  ENDMETHOD.
  METHOD create.
    result = NEW #( owner ).
  ENDMETHOD.
ENDCLASS.
```

```abap
DATA(acc) = lcl_account=>create( `Alice` ).   " => は静的メソッドの呼び出し
acc->deposit( 100 ).                          " -> はインスタンスメソッドの呼び出し
acc->deposit( amount = 50 ).                  " 引数名を付けても呼べる
out->write( acc->balance( ) ).                " 150
```

`lcl_` で始まるのはローカルクラス（そのクラスやプログラムの中だけで使う）、`zcl_` などで始まるのはリポジトリに登録するグローバルクラスの命名の慣習です。継承は `INHERITING FROM`、インターフェースは `INTERFACES` で宣言し、インターフェースのメソッドは `インターフェース名~メソッド名` で実装します。

### 例外処理

例外はクラスで表し、`TRY` / `CATCH` / `ENDTRY` で受け取ります。0 での割り算などの実行時エラーも `cx_sy_` で始まる例外クラスで捕まえられます。

```abap
TRY.
    DATA(zero) = 0.
    DATA(r) = 10 / zero.
  CATCH cx_sy_zerodivide INTO DATA(err).
    out->write( `0 で割りました` ).             " 0 で割りました
ENDTRY.

TRY.
    DATA(num) = CONV i( `abc` ).
  CATCH cx_sy_conversion_no_number.
    out->write( `数値に変換できません` ).       " 数値に変換できません
ENDTRY.
```

独自の例外は `cx_static_check`（呼び出し側での処理が必須）などを継承して作り、`RAISE EXCEPTION NEW` で投げます。メソッドが投げる例外は `RAISING` で宣言します。

```abap
CLASS lcx_out_of_stock DEFINITION INHERITING FROM cx_static_check.
ENDCLASS.

CLASS lcl_shop DEFINITION.
  PUBLIC SECTION.
    METHODS buy IMPORTING stock TYPE i RAISING lcx_out_of_stock.
ENDCLASS.

CLASS lcl_shop IMPLEMENTATION.
  METHOD buy.
    IF stock <= 0.
      RAISE EXCEPTION NEW lcx_out_of_stock( ).
    ENDIF.
  ENDMETHOD.
ENDCLASS.
```

```abap
TRY.
    NEW lcl_shop( )->buy( 0 ).
  CATCH lcx_out_of_stock.
    out->write( `在庫切れ` ).                   " 在庫切れ
ENDTRY.
```

### データベースの読み書き（ABAP SQL）

ABAP の大きな特徴は、データベースへの問い合わせ（ABAP SQL）を言語の文として書けることです。ABAP の変数を使うときは `@` を付けます。次の例は、SAP のデモ用テーブル `/dmo/flight`（ABAP Flight Reference Scenario）を読むものです。

```abap
DATA(carrier) = `LH`.

SELECT carrier_id, connection_id, flight_date, price, currency_code
  FROM /dmo/flight
  WHERE carrier_id = @carrier
  ORDER BY flight_date
  INTO TABLE @DATA(flights)
  UP TO 5 ROWS.

out->write( |{ lines( flights ) } 件| ).
LOOP AT flights INTO DATA(f).
  out->write( |{ f-connection_id } { f-flight_date DATE = ISO } { f-price } { f-currency_code }| ).
ENDLOOP.

SELECT SINGLE @abap_true FROM /dmo/flight
  WHERE carrier_id = @carrier
  INTO @DATA(exists).
```

ABAP Cloud では、データベースのテーブルを直接読む代わりに、**CDS ビュー**（コア・データ・サービス）で定義したデータモデルを読むのが基本です。

### CDS ビューと RAP

新しい業務アプリは **RAP**（ABAP RESTful Application Programming Model）で作ります。CDS ビューでデータモデルを定義し、振る舞い定義（BDEF）で作成・更新・削除などの操作を宣言して、OData サービスとして公開すると、SAP Fiori の画面から使えるようになります。

```sql
@AccessControl.authorizationCheck: #NOT_REQUIRED
@EndUserText.label: '便の一覧'
define view entity ZI_Flight
  as select from /dmo/flight
{
  key carrier_id    as CarrierId,
  key connection_id as ConnectionId,
  key flight_date   as FlightDate,
      @Semantics.amount.currencyCode: 'CurrencyCode'
      price         as Price,
      currency_code as CurrencyCode
}
```

CDS ビューは ADT で「Data Definition」として作ります（上の例は SQL 風の CDS の構文です）。業務ロジックは、振る舞い定義から生成される振る舞い実装クラス（`lhc_` で始まるローカルクラス）に、検証（validation）や計算（determination）として ABAP で書きます。

### ABAP Cloud と従来の ABAP

いまの ABAP には、使える文や API を制限した **ABAP Cloud**（言語バージョン「ABAP for Cloud Development」）と、すべての機能を使える従来の ABAP（Standard ABAP）があります。

- ABAP Cloud では、SAP が「リリース済み」として公開した API と CDS ビューだけを使い、SAP 標準のコードを直接書き換えない（**クリーンコア**）。SAP BTP ABAP 環境と S/4HANA Cloud Public Edition ではこちらだけが使える
- 画面出力の `WRITE` や、SAP GUI の画面（ダイナプロ）などの古い機能は ABAP Cloud では使えない
- オンプレミスの S/4HANA でも、新しい開発には ABAP Cloud の書き方が推奨されている

コードの管理には、ABAP のオブジェクトを Git リポジトリと同期する **abapGit** や、SAP 公式の gCTS が使われます。

### よく使う組み込み関数とクラス

```abap
DATA(itab) = VALUE string_table( ( `b` ) ( `a` ) ( `c` ) ).
SORT itab.
out->write( concat_lines_of( table = itab sep = `,` ) ).   " a,b,c
out->write( lines( itab ) ).                               " 3
out->write( to_lower( `ABAP` ) ).                          " abap
out->write( reverse( `abc` ) ).                            " cba
out->write( repeat( val = `ab` occ = 3 ) ).                " ababab
out->write( shift_left( val = `xxabc` sub = `x` ) ).       " abc
out->write( matches( val = `2026-12-12` regex = `\d{4}-\d{2}-\d{2}` ) ).  " X
out->write( count( val = `banana` sub = `a` ) ).           " 3
out->write( abs( -5 ) ).                                   " 5
out->write( nmax( val1 = 3 val2 = 9 ) ).                   " 9
```

日付・時刻や利用者の情報は、ABAP Cloud ではリリース済みのクラス `cl_abap_context_info` から取ります（従来の ABAP では `sy-datum`・`sy-uzeit` も使われます）。日付型 `d` は `YYYYMMDD` 形式の文字で、日数を足し引きできます。

```abap
DATA(today) = cl_abap_context_info=>get_system_date( ).
DATA(due) = CONV d( '20260401' ).
due = due + 30.                                            " 30 日後
out->write( |{ due DATE = ISO }| ).                        " 2026-05-01
out->write( CONV d( '20261231' ) - CONV d( '20260401' ) ). " 274（日数の差）
```

この他、JSON の変換には `/ui2/cl_json` や XCO ライブラリ（`xco_cp_json` など）、乱数には `cl_abap_random_int` などのクラスが使えます。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を「単語: 回数」の形で出力するコードを書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```abap
TYPES: BEGIN OF ty_count,
         word  TYPE string,
         count TYPE i,
       END OF ty_count,
       ty_counts TYPE SORTED TABLE OF ty_count WITH UNIQUE KEY word.

DATA counts TYPE ty_counts.
DATA(text) = `The cat and the hat. The END and the start`.

" 英字以外を空白にしてから、空白で区切る
DATA(clean) = replace( val = to_lower( text ) regex = `[^a-z']+` with = ` ` occ = 0 ).
SPLIT condense( clean ) AT ` ` INTO TABLE DATA(words).

LOOP AT words INTO DATA(w).
  IF line_exists( counts[ word = w ] ).
    counts[ word = w ]-count += 1.
  ELSE.
    INSERT VALUE #( word = w count = 1 ) INTO TABLE counts.
  ENDIF.
ENDLOOP.

DATA ranking TYPE STANDARD TABLE OF ty_count WITH EMPTY KEY.
ranking = counts.
SORT ranking BY count DESCENDING word ASCENDING.

LOOP AT ranking INTO DATA(r) TO 3.
  out->write( |{ r-word }: { r-count }| ).
ENDLOOP.
" the: 4
" and: 2
" cat: 1
```

キーで常に並ぶ `SORTED` テーブルに単語ごとの回数を貯め、最後に `STANDARD` テーブルへ移して「回数の降順、同数なら単語の昇順」に並べ替えています。`LOOP AT ... TO 3` で先頭の 3 行だけを処理します。`+=` は ABAP 7.54 以降で使える書き方です。

</details>
