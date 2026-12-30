---
can:
  - { text: 並べ替え、ページ番号、支店ごとの小計が付いた帳票を、小計の計算を書かずに出せる, see: 支店ごとに小計を出す売上帳票 }
  - { text: 台帳と 1 日分の取引を突き合わせ、全件をメモリに載せずに新しい台帳を作れる, see: 取引を突き合わせて台帳を更新する }
  - { text: 切り捨て、四捨五入、切り上げを、1 つの計算式から項目ごとに変えて受け取れる, see: 端数の処理を受け取る項目で決める }
  - { text: データベースサーバーなしで、キーを指定して読み書きできるファイルを持てる, see: 索引ファイルをキーで読み書きする }
  - { text: COBOL で書かれた計算を残したまま、Python のプログラムから呼び出せる, see: COBOL の計算を Python から呼ぶ }
note: コードは自由形式です（SQL と JCL の節だけ固定形式）。`PERFORM UNTIL EXIT` は、`EXIT PERFORM` を実行するまで回り続ける繰り返しです。
checked: GnuCOBOL 3.2（索引ファイルに Berkeley DB を使う構成）で実行。Open COBOL ESQL 1.4 と PostgreSQL 16、Python 3.13。z/OS の JCL は動かしていない
---

## この言語ならではの書き方

### PICTURE で表示の形まで決める

> 桁区切り、通貨記号、負の印を変数の型に書いておき、代入するだけで帳票の形にする。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. EDIT-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 AMOUNT    PIC S9(7) VALUE 1234.
01 BILL      PIC $$,$$$,$$9.              *> $ が数字の直前まで動く
01 CHEQUE    PIC *,***,**9.               *> 空いた桁を * で埋める
01 LEDGER    PIC Z,ZZZ,ZZ9CR.             *> 負のときだけ CR が付く
01 DIFF      PIC +++++++9.                *> 符号が数字の直前まで動く
01 DELIVERY  PIC 9999/99/99.
01 STOCK     PIC ZZZ9 BLANK WHEN ZERO.
PROCEDURE DIVISION.
    MOVE AMOUNT TO BILL CHEQUE LEDGER DIFF
    DISPLAY "[" BILL "] [" CHEQUE "]"     *> [    $1,234] [****1,234]
    DISPLAY "[" LEDGER "] [" DIFF "]"     *> [    1,234  ] [   +1234]

    MULTIPLY -1 BY AMOUNT
    MOVE AMOUNT TO BILL LEDGER DIFF
    DISPLAY "[" LEDGER "] [" DIFF "]"     *> [    1,234CR] [   -1234]
    DISPLAY "[" BILL "]"                  *> [    $1,234]（負の印が消えた）

    MOVE LEDGER TO AMOUNT
    DISPLAY AMOUNT                        *> -0001234（数値に戻る）
    MOVE 20261225 TO DELIVERY   MOVE 0 TO STOCK
    DISPLAY DELIVERY " [" STOCK "]"       *> 2026/12/25 [    ]
    STOP RUN.
```

多くの言語の書式は、表示する関数に渡す文字列です。COBOL では変数の型の一部で、`MOVE` した時点で文字の並びができあがります。`$$,$$$` のように記号を並べると、余った桁の分だけ記号が右へ寄ります。`*` は小切手の金額欄に使われてきた形で、数字の前に書き足されるのを防ぎます。逆向きに、編集項目を数値項目へ `MOVE` すると、記号を外した値になります。

`BILL` のように符号の置き場所がない項目へ負の値を入れると、印だけが黙って消えます。返金がありうる金額には、`CR`、`-`、`+` のどれかを必ず入れておきます。

### 端数の処理を受け取る項目で決める

> 1 つの式の結果を、切り捨て、四捨五入、切り上げのそれぞれで同時に受け取る。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. ROUND-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 AMOUNT       PIC S9(5).
01 RATE         PIC V999 VALUE 0.125.
01 RESULTS.
   05 CUT       PIC -(5)9.                *> 切り捨て
   05 HALF-UP   PIC -(5)9.                *> 四捨五入
   05 CEIL-UP   PIC -(5)9.                *> 切り上げ
   05 TO-EVEN   PIC -(5)9.                *> ちょうど半分なら偶数へ
   05 EXACT     PIC -(5)9.999.            *> 小数 3 桁まで
01 SHARE        PIC 9(3)V99.
PROCEDURE DIVISION.
MAIN-PARA.
    MOVE 98 TO AMOUNT     PERFORM CALC    *>     12    12    13    12    12.250
    MOVE 100 TO AMOUNT    PERFORM CALC    *>     12    13    13    12    12.500
    MOVE -100 TO AMOUNT   PERFORM CALC    *>    -12   -13   -13   -12   -12.500

    COMPUTE SHARE = 100 / 3 * 3
    DISPLAY SHARE                         *> 099.99
    COMPUTE SHARE = 100 * 3 / 3
    DISPLAY SHARE                         *> 100.00
    STOP RUN.
CALC.
    COMPUTE CUT
            HALF-UP ROUNDED
            CEIL-UP ROUNDED MODE IS AWAY-FROM-ZERO
            TO-EVEN ROUNDED MODE IS NEAREST-EVEN
            EXACT = AMOUNT * RATE
    DISPLAY RESULTS.
```

`COMPUTE` の左辺には項目をいくつでも並べられます。式は 1 回だけ計算され、結果は項目ごとの桁に合わせて別々に丸められます。何も書かなければ切り捨てです。税額は切り捨て、明細の表示は四捨五入、検算用は小数 3 桁まで、という決まりをそのまま式の横に書けます。`MODE IS` は COBOL 2014 で入った指定で、IBM の Enterprise COBOL 6.5 が挙げる対応機能の一覧には載っていません。`ROUNDED` だけなら、GnuCOBOL でも IBM でも四捨五入です。

10 進数で正確なのは、足し算、引き算、掛け算です。割り算は途中で桁が打ち切られ、`100 / 3 * 3` は 100 に戻りません。途中で何桁残すかは処理系によって違うので、割り算は式の最後に置きます。

### 1 つの領域に種類の違う行を重ねる

> 先頭の 1 文字で意味が変わる固定長の行を、変換せずに種類ごとの項目名で読む。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. TRANSFER.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 DETAIL-REC.                            *> 2: 振込 1 件
   05 KIND         PIC X.
      88 IS-DETAIL    VALUE "2".
      88 IS-TRAILER   VALUE "8".
   05 PAYEE        PIC X(6).
   05 YEN          PIC 9(9).
01 TRAILER-REC REDEFINES DETAIL-REC.      *> 8: 件数と合計
   05              PIC X.
   05 T-COUNT      PIC 9(5).
   05 T-TOTAL      PIC 9(10).
01 N               PIC 9(5)  VALUE 0.
01 TOTAL           PIC 9(10) VALUE 0.
PROCEDURE DIVISION.
MAIN-PARA.
    MOVE "2ANN   000120000" TO DETAIL-REC   PERFORM ONE-LINE
    MOVE "2BOB   000098000" TO DETAIL-REC   PERFORM ONE-LINE
    MOVE "8000020000218000" TO DETAIL-REC   PERFORM ONE-LINE
    DISPLAY PAYEE " " YEN                 *> 000020 000218000（種類を見ずに読んだ）
    STOP RUN.
ONE-LINE.
    EVALUATE TRUE
        WHEN IS-DETAIL
            ADD 1 TO N   ADD YEN TO TOTAL
        WHEN IS-TRAILER AND T-COUNT = N AND T-TOTAL = TOTAL
            DISPLAY "照合 OK " N " 件"      *> 照合 OK 00002 件
        WHEN OTHER
            DISPLAY "照合 NG"
    END-EVALUATE.
```

`REDEFINES` を付けた項目は、新しい領域を取らず、前の項目と同じバイトを別の区切り方で見ます。JSON のように読み込んで変換する段階がなく、行を領域に置いた時点で、どちらの項目名でも読めます。見出し、明細、合計の行が混ざる振込データや請求データは、この形で扱います。ファイルの場合は、`FD` の下に 01 の項目を並べて書くだけで同じ領域になり、`REDEFINES` は要りません。

どの見方が正しいかは、COBOL は確かめません。合計の行を明細の項目名で読んでも、エラーにならずに別の数字が出ます。先に `KIND` を調べてから読みます。

### 判定表をそのまま EVALUATE にする

> 会員かどうか、地域、金額の組み合わせで決まる規則を、仕様書の表と同じ並びで書く。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. SHIPPING.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 MEMBER          PIC X.
   88 IS-MEMBER    VALUE "Y" FALSE "N".
01 AREA-CODE       PIC XX.
   88 REMOTE       VALUE "01" "47".
01 TOTAL           PIC 9(6).
01 FEE             PIC 9(4).
PROCEDURE DIVISION.
MAIN-PARA.
    SET IS-MEMBER TO TRUE
    MOVE "13" TO AREA-CODE   MOVE 1200 TO TOTAL   PERFORM DECIDE   *> 送料 0000
    MOVE "47" TO AREA-CODE                        PERFORM DECIDE   *> 送料 0800
    SET IS-MEMBER TO FALSE
    MOVE "13" TO AREA-CODE   MOVE 9000 TO TOTAL   PERFORM DECIDE   *> 送料 0300
    MOVE 1200 TO TOTAL                            PERFORM DECIDE   *> 送料 0600
    STOP RUN.
DECIDE.
    *>       会員       離島など    金額
    EVALUATE IS-MEMBER ALSO REMOTE ALSO TOTAL
        WHEN TRUE      ALSO FALSE  ALSO ANY               MOVE 0    TO FEE
        WHEN TRUE      ALSO TRUE   ALSO ANY               MOVE 800  TO FEE
        WHEN FALSE     ALSO FALSE  ALSO 5000 THRU 999999  MOVE 300  TO FEE
        WHEN FALSE     ALSO FALSE  ALSO ANY               MOVE 600  TO FEE
        WHEN OTHER                                        MOVE 1500 TO FEE
    END-EVALUATE
    DISPLAY "送料 " FEE.
```

`ALSO` で区切ると、複数の値を同時に比べられます。1 つの `WHEN` が表の 1 行にあたり、`ANY` は「どれでもよい」の列です。C の `switch` と違って次の行へは流れず、上から見て最初に合った行だけが動きます。`MOVE` を書かずに `WHEN` を続けると、「どちらかに合えば」という意味になります。

88 レベルの条件名は変数ではなく、`MEMBER` の値に付けた名前です。`FALSE "N"` を付けておくと `SET IS-MEMBER TO FALSE` と書け、プログラムのあちこちに `"N"` を書かずに済みます。条件が 1 つだけなら `IF` で足ります。

## 一歩進んだ記法

### 数値をバイトの並びとして見る

> ファイルのレコード長を計算し、「数字ではない値」で止まったデータを読み解く。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. HEX-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 ZONED        PIC S9(5)         VALUE -12345.   *> 何も書かなければ 1 桁 1 バイト
01 PACKED       PIC S9(5) COMP-3  VALUE -12345.   *> 1 バイトに 2 桁
01 BIG          PIC S9(5) COMP    VALUE -12345.   *> 2 進数
01 REC.
   05 REC-NAME  PIC X(3).
   05 REC-YEN   PIC S9(5) COMP-3.
PROCEDURE DIVISION.
    DISPLAY FUNCTION HEX-OF(ZONED)                *> 3132333475（5 バイト）
    DISPLAY FUNCTION HEX-OF(PACKED)               *> 12345D（3 バイト）
    DISPLAY FUNCTION HEX-OF(BIG)                  *> FFFFCFC7（4 バイト）

    MOVE SPACES TO REC                            *> 集団項目を空白で埋める
    DISPLAY FUNCTION HEX-OF(REC)                  *> 202020202020
    IF REC-YEN IS NOT NUMERIC
        DISPLAY "数字ではない"                      *> 数字ではない
    END-IF
    ADD 1 TO REC-YEN
    DISPLAY REC-YEN                               *> +20203
    INITIALIZE REC                                *> 型に合わせて空白と 0 を入れる
    DISPLAY FUNCTION HEX-OF(REC)                  *> 20202000000C
    STOP RUN.
```

同じ `PIC S9(5)` でも、後ろに書く `USAGE` で長さが変わります。`COMP-3`（パック 10 進数）は 1 バイトに 2 桁を詰め、最後の 4 ビットを符号に使います。`C` が正、`D` が負です。何も書かない形では符号が最後の 1 桁に重なるため、`-12345` をテキストとして開くと `1234u` に見えます（メインフレームの文字コードでは `1234N`）。`HEX-OF` は中身を 16 進数で返す関数で、GnuCOBOL 3.2 と、IBM の Enterprise COBOL 6.3 以降にあります。

集団項目への `MOVE SPACES` は、中の型を見ずに全体を空白で埋めます。空白はパック 10 進数として正しくないので、続く計算は意味のない値になります。IBM のメインフレームでは、異常終了コード S0C7 で止まる典型的な原因です。GnuCOBOL でも `-debug` を付けると `'REC-YEN' (Type: PACKED-DECIMAL) not numeric` と出て止まります。初期化には `INITIALIZE` を使います。

### 表を並べ替えて二分探索する

> 件数の変わる表をその場で並べ替え、`SEARCH ALL` の 1 文でキーから行を探す。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. PRICE-LIST.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 N               PIC 99 VALUE 4.
01 PRICES.
   05 ITEM         OCCURS 1 TO 50 TIMES DEPENDING ON N
                   ASCENDING KEY IS CODE-NO  INDEXED BY IX.
      10 CODE-NO   PIC X(3).
      10 YEN       PIC 9(4).
PROCEDURE DIVISION.
MAIN-PARA.
    MOVE "D040400C030300B020200A010100" TO PRICES
    PERFORM FIND-D04                      *> D04 なし（並んでいない）
    SORT ITEM ASCENDING KEY CODE-NO
    DISPLAY PRICES                        *> A010100B020200C030300D040400
    PERFORM FIND-D04                      *> D04 0400
    MOVE 2 TO N
    DISPLAY PRICES                        *> A010100B020200
    PERFORM FIND-D04                      *> D04 なし
    STOP RUN.
FIND-D04.
    SEARCH ALL ITEM
        AT END DISPLAY "D04 なし"
        WHEN CODE-NO(IX) = "D04" DISPLAY "D04 " YEN(IX)
    END-SEARCH.
```

`SEARCH` が先頭から順に見るのに対し、`SEARCH ALL` は真ん中から半分ずつ絞り込みます。どの項目の順に並んでいるかは、表の定義に `ASCENDING KEY` として書いておきます。これは約束を書いただけで、並べ替えも確認もしません。並んでいない表では、最初の結果のように、ある行が「なし」になることがあります。エラーは出ません。

`DEPENDING ON N` を付けた表は、`N` の値に合わせて長さが変わります。`MOVE 2 TO N` のあとは、表示も検索も 2 件分です。メモリは最大の 50 件分が最初に確保されているので、増やすときも `N` を変えてから書き込みます。件数の上限が読めないデータは、表ではなくファイルに置きます。

### SORT の途中に処理をはさむ

> ファイルを並べ替える文に、前の選別と後ろの集計を段落として差し込む。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. BEST-SALES.
ENVIRONMENT DIVISION.
INPUT-OUTPUT SECTION.
FILE-CONTROL.
    SELECT SALES ASSIGN TO "best.txt" ORGANIZATION LINE SEQUENTIAL.
    SELECT WORK  ASSIGN TO "sort.tmp".
DATA DIVISION.
FILE SECTION.
FD SALES.
01 SALES-REC      PIC X(12).
SD WORK.                                          *> SD は並べ替え用のファイル
01 WORK-REC.
   05 STORE       PIC X(6).
   05 YEN         PIC 9(6).
WORKING-STORAGE SECTION.
01 LAST-STORE     PIC X(6) VALUE SPACES.
PROCEDURE DIVISION.
MAIN-PARA.
    SORT WORK ON ASCENDING KEY STORE DESCENDING KEY YEN
        INPUT PROCEDURE IS PICK-VALID  OUTPUT PROCEDURE IS SHOW-BEST
    STOP RUN.
PICK-VALID.
    OPEN INPUT SALES
    PERFORM UNTIL EXIT
        READ SALES INTO WORK-REC AT END EXIT PERFORM END-READ
        IF YEN IS NUMERIC  RELEASE WORK-REC  END-IF        *> 並べ替えへ 1 件渡す
    END-PERFORM
    CLOSE SALES.
SHOW-BEST.
    PERFORM UNTIL EXIT
        RETURN WORK AT END EXIT PERFORM END-RETURN         *> 並んだ順に 1 件もらう
        IF STORE NOT = LAST-STORE  DISPLAY WORK-REC  END-IF
        MOVE STORE TO LAST-STORE
    END-PERFORM.
```

店ごとに、いちばん高い売上だけを表示します。

```text
best.txt        出力
OSAKA 001200    KYOTO 000900
TOKYO 000300    OSAKA 004500
OSAKA 004500    TOKYO 002000
KYOTO 000900
TOKYO 00X000
TOKYO 002000
```

`SORT` は関数ではなく文で、`PICK-VALID` を実行し、渡された分を並べ、`SHOW-BEST` を実行するところまでを 1 文で進めます。`RELEASE` と `RETURN` は、ファイルの `WRITE` と `READ` にあたります。並べ替えに入る前に不要な行を落とすので、作業用のファイルも小さくなります。メモリに収まらない件数でも、一時ファイルに書き出しながら並べます。

選別も集計も要らなければ、`SORT WORK ON ASCENDING KEY STORE USING SALES GIVING RESULT` のように、ファイルからファイルへ直接並べ替えられます（`RESULT` は、別に `SELECT` と `FD` を書いた出力用のファイル）。

### 索引ファイルをキーで読み書きする

> データベースを用意せずに、キーで 1 件を取り出して書き換え、別の順でも読む。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. STOCK-DEMO.
ENVIRONMENT DIVISION.
INPUT-OUTPUT SECTION.
FILE-CONTROL.
    SELECT STOCK ASSIGN TO "stock.dat" ORGANIZATION INDEXED ACCESS DYNAMIC
        RECORD KEY IS CODE-NO                     *> 重複を許さないキー
        ALTERNATE RECORD KEY IS SHELF WITH DUPLICATES
        FILE STATUS IS FS.
DATA DIVISION.
FILE SECTION.
FD STOCK.
01 STOCK-REC.
   05 CODE-NO    PIC X(4).
   05 SHELF      PIC X(3).
   05 QTY        PIC 9(4).
WORKING-STORAGE SECTION.
01 FS            PIC XX.
PROCEDURE DIVISION.
    OPEN OUTPUT STOCK
    WRITE STOCK-REC FROM "P300R020040"
    WRITE STOCK-REC FROM "P100R020015"
    WRITE STOCK-REC FROM "P200R010008"
    WRITE STOCK-REC FROM "P100R090001"
    DISPLAY FS                                    *> 22（P100 はもうある）
    CLOSE STOCK

    OPEN I-O STOCK
    MOVE "P100" TO CODE-NO   READ STOCK           *> キーで 1 件読む
    SUBTRACT 5 FROM QTY      REWRITE STOCK-REC

    MOVE "R02" TO SHELF
    START STOCK KEY IS >= SHELF                   *> 棚の順で、R02 の先頭へ移る
    PERFORM UNTIL EXIT
        READ STOCK NEXT AT END EXIT PERFORM END-READ
        DISPLAY SHELF " " CODE-NO " " QTY         *> R02 P300 0040 / R02 P100 0010
    END-PERFORM
    CLOSE STOCK
    STOP RUN.
```

`ORGANIZATION INDEXED` のファイルは、レコードの一部をキーとして索引を持ちます。キーに値を入れて `READ` すると 1 件、`START` で位置を決めて `READ NEXT` を繰り返すとその順に読めます。z/OS では VSAM の KSDS というデータセットが、GnuCOBOL では Berkeley DB などのライブラリが受け持ちます。

書き込みの失敗は、例外ではなく `FILE STATUS` の値で分かります。上の `22` はキーの重複です。`FILE STATUS` を書いておくと処理は止まらずに進むので、読み書きのたびに値を確かめます。

索引を扱えるかは GnuCOBOL の作り方で決まります。Ubuntu 24.04 では、`gnucobol3` は使え、`gnucobol4` は使えませんでした。`cobc --info` の `indexed file handler` が `disabled` でなければ動きます。複数の利用者が同時に更新するデータや、条件を組み合わせた検索には、[PostgreSQL](/entries/postgresql/) などを使います。

## 小さな実装例

### 支店ごとに小計を出す売上帳票

> 帳票の形と小計の区切りを宣言し、データを 1 件ずつ渡すだけで印刷用の一覧を作る。

売上ファイルを支店と担当者の順に並べ、見出し、小計、総合計を付けて `report.txt` に書き出すプログラムです。`salesrep.cob` として保存します。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. SALES-REPORT.
ENVIRONMENT DIVISION.
INPUT-OUTPUT SECTION.
FILE-CONTROL.
    SELECT SALES   ASSIGN TO "sales.txt"  ORGANIZATION LINE SEQUENTIAL.
    SELECT LISTING ASSIGN TO "report.txt" ORGANIZATION LINE SEQUENTIAL.
    SELECT WORK    ASSIGN TO "sort.tmp".
DATA DIVISION.
FILE SECTION.
FD SALES.
01 SALES-REC           PIC X(22).
SD WORK.
01 WORK-REC.
   05 BRANCH           PIC X(6).
   05 STAFF            PIC X(6).
   05 ITEM-CODE        PIC X(4).
   05 YEN              PIC 9(6).
FD LISTING REPORT IS SALES-LIST.
REPORT SECTION.
RD SALES-LIST
   CONTROLS ARE FINAL BRANCH                        *> この値が変わったら小計
   PAGE LIMIT 20 LINES HEADING 1 FIRST DETAIL 4 LAST DETAIL 16 FOOTING 18.
01 TYPE PAGE HEADING.
   05 LINE 1.
      10 COLUMN 1      PIC X(12)      VALUE "SALES REPORT".
      10 COLUMN 27     PIC X(4)       VALUE "PAGE".
      10 COLUMN 32     PIC Z9         SOURCE PAGE-COUNTER.
   05 LINE 2 COLUMN 1  PIC X(33)      VALUE ALL "-".
01 SALES-LINE TYPE DETAIL LINE PLUS 1.
   05 COLUMN 1         PIC X(6)       SOURCE BRANCH GROUP INDICATE.
   05 COLUMN 9         PIC X(6)       SOURCE STAFF.
   05 COLUMN 17        PIC X(4)       SOURCE ITEM-CODE.
   05 COLUMN 24        PIC ZZ,ZZZ,ZZ9 SOURCE YEN.
01 TYPE CONTROL FOOTING BRANCH LINE PLUS 1 NEXT GROUP PLUS 1.
   05 COLUMN 9         PIC X(8)       VALUE "SUBTOTAL".
   05 COLUMN 24        PIC ZZ,ZZZ,ZZ9 SUM YEN.
01 TYPE CONTROL FOOTING FINAL LINE PLUS 1.
   05 COLUMN 1         PIC X(5)       VALUE "TOTAL".
   05 COLUMN 24        PIC ZZ,ZZZ,ZZ9 SUM YEN.
PROCEDURE DIVISION.
MAIN-PARA.
    SORT WORK ON ASCENDING KEY BRANCH STAFF ITEM-CODE
        USING SALES  OUTPUT PROCEDURE IS PRINT-ALL
    STOP RUN.
PRINT-ALL.
    OPEN OUTPUT LISTING
    INITIATE SALES-LIST
    PERFORM UNTIL EXIT
        RETURN WORK AT END EXIT PERFORM END-RETURN
        GENERATE SALES-LINE                         *> 明細 1 行。小計も自動で出る
    END-PERFORM
    TERMINATE SALES-LIST
    CLOSE LISTING.
```

```sh
cobc -x salesrep.cob && ./salesrep && cat report.txt
```

`sales.txt` と、できた `report.txt` です（1 ページの行数まで足される空行は省いています）。

```text
TOKYO ANN   A100120000
OSAKA BOB   B200035000
TOKYO CHO   A100060000
OSAKA BOB   A100120000
TOKYO ANN   C300004800
OSAKA DAN   C300009600
```

```text
SALES REPORT              PAGE  1
---------------------------------

OSAKA   BOB     A100      120,000
        BOB     B200       35,000
        DAN     C300        9,600
        SUBTOTAL          164,600

TOKYO   ANN     A100      120,000
        ANN     C300        4,800
        CHO     A100       60,000
        SUBTOTAL          184,800
TOTAL                     349,400
```

`PROCEDURE DIVISION` には、合計の変数も、支店が変わったかを調べる `IF` も、改ページの処理もありません。`REPORT SECTION` に書いた形をもとに、`GENERATE` が 1 件ごとに前の値と比べ、必要なら小計や見出しを先に出します。`GROUP INDICATE` は、同じ支店名を 2 行目から省く指定です。

この機能は Report Writer と呼ばれます。IBM の Enterprise COBOL では別製品のプリコンパイラが要るため、現場のコードでは「前の支店コードを取っておいて比べる」処理を手で書いたものも多く見かけます。

### 取引を突き合わせて台帳を更新する

> 並べ替え済みの 2 つのファイルを同時に読み進め、何件あっても 1 回の通し読みで済ませる。

口座の台帳 `old.txt` に 1 日分の入出金 `trans.txt` を反映し、新しい台帳 `new.txt` を作るプログラムです。`update.cob` として保存します。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. UPDATE-MASTER.
ENVIRONMENT DIVISION.
INPUT-OUTPUT SECTION.
FILE-CONTROL.
    SELECT OLD-FILE   ASSIGN TO "old.txt"   ORGANIZATION LINE SEQUENTIAL.
    SELECT TRANS-FILE ASSIGN TO "trans.txt" ORGANIZATION LINE SEQUENTIAL.
    SELECT NEW-FILE   ASSIGN TO "new.txt"   ORGANIZATION LINE SEQUENTIAL.
DATA DIVISION.
FILE SECTION.
FD OLD-FILE.
01 OLD-REC         PIC X(12).
FD TRANS-FILE.
01 TRANS-REC       PIC X(13).
FD NEW-FILE.
01 NEW-REC         PIC X(12).
WORKING-STORAGE SECTION.
01 MASTER.
   05 M-ACCOUNT    PIC X(4).
   05 M-BALANCE    PIC 9(8).
01 TRANS.
   05 T-ACCOUNT    PIC X(4).
   05 T-KIND       PIC X.
      88 DEPOSIT   VALUE "D".
      88 WITHDRAW  VALUE "W".
   05 T-YEN        PIC 9(8).
PROCEDURE DIVISION.
MAIN-PARA.
    OPEN INPUT OLD-FILE TRANS-FILE OUTPUT NEW-FILE
    PERFORM READ-MASTER
    PERFORM READ-TRANS
    PERFORM UNTIL M-ACCOUNT = HIGH-VALUES AND T-ACCOUNT = HIGH-VALUES
        EVALUATE TRUE
            WHEN T-ACCOUNT < M-ACCOUNT                *> 台帳にない口座
                DISPLAY "口座なし " T-ACCOUNT " " T-YEN
                PERFORM READ-TRANS
            WHEN T-ACCOUNT = M-ACCOUNT
                PERFORM APPLY-TRANS
                PERFORM READ-TRANS
            WHEN OTHER                                *> この口座の取引は終わり
                WRITE NEW-REC FROM MASTER
                PERFORM READ-MASTER
        END-EVALUATE
    END-PERFORM
    CLOSE OLD-FILE TRANS-FILE NEW-FILE
    STOP RUN.
APPLY-TRANS.
    EVALUATE TRUE
        WHEN DEPOSIT                          ADD T-YEN TO M-BALANCE
        WHEN WITHDRAW AND T-YEN <= M-BALANCE  SUBTRACT T-YEN FROM M-BALANCE
        WHEN OTHER  DISPLAY "処理できない取引 " T-ACCOUNT " " T-YEN
    END-EVALUATE.
READ-MASTER.
    READ OLD-FILE INTO MASTER AT END MOVE HIGH-VALUES TO MASTER END-READ.
READ-TRANS.
    READ TRANS-FILE INTO TRANS AT END MOVE HIGH-VALUES TO TRANS END-READ.
```

```sh
cobc -x update.cob && ./update
```

```text
old.txt         trans.txt        new.txt
100100050000    1001W00020000    100100035000
100200008000    1001D00005000    100200008000
100300120000    1002W00009000    100300120000
100500000000    1004D00001000    100500030000
                1005D00030000
```

```text
処理できない取引 1002 00009000
口座なし 1004 00001000
```

2 つのファイルが口座番号の順に並んでいれば、メモリに置くのはそれぞれ 1 件ずつで足ります。`HIGH-VALUES` は、どんな文字より大きい値です。読み終わった側のキーに入れておくと、残った側がいつも小さくなり、「片方だけ終わった場合」の分岐が要りません。残高が足りない 1002 の出金は、表示だけして台帳には反映しません。元の台帳は書き換えないので、失敗しても同じ入力でやり直せます。

並び順は確かめていません。`trans.txt` で 1005 の行を先頭に置くと、続く 1001 と 1002 の取引が「口座なし」と表示され、反映されません。実際の処理では、直前に取引を並べ替えます。

## ライブラリと組み合わせる

### 埋め込み SQL で PostgreSQL を読む

> メインフレームの Db2 と同じ `EXEC SQL` の形で、SELECT の結果を 1 行ずつ受け取る。

COBOL の中に SQL を書くには、コンパイルの前に SQL を `CALL` に置き換えるプリコンパイラを使います。[PostgreSQL](/entries/postgresql/) には、オープンソースの [Open COBOL ESQL](https://github.com/opensourcecobol/Open-COBOL-ESQL)（ocesql）があり、ソースから入れます。次の `lowstock.cbl` は、`stock` 表（PEN が 15 個、NOTE が 8 個、ERASER が 3 個）から、10 個より少ない商品を表示します。ここでは固定形式で書くので、文は 12 桁目から始まります。

```cobol
       IDENTIFICATION DIVISION.
       PROGRAM-ID. LOWSTOCK.
       DATA DIVISION.
       WORKING-STORAGE SECTION.
           EXEC SQL BEGIN DECLARE SECTION END-EXEC.
       01 DB-NAME       PIC X(40).
       01 DB-USER       PIC X(40).
       01 DB-PASS       PIC X(40).
       01 LIMIT-QTY     PIC S9(5) VALUE 10.
       01 ITEM-NAME     PIC X(10).
       01 QTY           PIC S9(5).
           EXEC SQL END DECLARE SECTION END-EXEC.
           EXEC SQL INCLUDE SQLCA END-EXEC.
       01 QTY-OUT       PIC ZZ9.
       PROCEDURE DIVISION.
           ACCEPT DB-NAME FROM ENVIRONMENT "DB_NAME".
           ACCEPT DB-USER FROM ENVIRONMENT "DB_USER".
           ACCEPT DB-PASS FROM ENVIRONMENT "DB_PASS".
           EXEC SQL CONNECT :DB-USER IDENTIFIED BY :DB-PASS
               USING :DB-NAME END-EXEC.
           PERFORM CHECK-SQL.
           EXEC SQL DECLARE LOW CURSOR FOR SELECT name, qty
               FROM stock WHERE qty < :LIMIT-QTY ORDER BY qty
           END-EXEC.
           EXEC SQL OPEN LOW END-EXEC.
           EXEC SQL FETCH LOW INTO :ITEM-NAME, :QTY END-EXEC.
           PERFORM UNTIL SQLCODE = 100
               PERFORM CHECK-SQL
               MOVE QTY TO QTY-OUT
               DISPLAY ITEM-NAME QTY-OUT
               EXEC SQL FETCH LOW INTO :ITEM-NAME, :QTY END-EXEC
           END-PERFORM.
           EXEC SQL DISCONNECT ALL END-EXEC.
           STOP RUN.
       CHECK-SQL.
           IF SQLCODE < 0
               DISPLAY "SQL エラー " SQLCODE " " SQLSTATE
               MOVE 1 TO RETURN-CODE
               STOP RUN
           END-IF.
```

```sh
ocesql lowstock.cbl lowstock.cob      # EXEC SQL を CALL に置き換える
cobc -x -I /usr/local/share/open-cobol-esql/copy lowstock.cob \
     -Q "-Wl,--no-as-needed" -L /usr/local/lib -locesql
export OCDB_DB_CHAR=UTF8               # 文字コード。指定しないと Shift_JIS で届く
DB_NAME=shop@localhost:5432 DB_USER=shop DB_PASS=... ./lowstock
# ERASER      3
# NOTE        8
```

SQL に渡す変数（ホスト変数）は、`:` を付けた COBOL の項目です。値は SQL の文字列に混ぜず、別のパラメーターとして送られます。`CONNECT … IDENTIFIED BY … USING` は ocesql の書き方で、Db2 では形が違います。カーソルは、まとめて返る SQL の結果を、ファイルの `READ` のように 1 件ずつ読むための仕組みです。

SQL が失敗しても例外は起きず、次の文へ進みます。`SQLCODE` が `0` なら成功、`100` は「もう行がない」、負の値はエラーです。`CONNECT` の直後の確認を省くと、パスワードの間違いが、後ろの `FETCH` で「カーソルがない」という別のエラーになって出ます。

ocesql 1.4 と Ubuntu 24.04 の組み合わせでは、ほかに注意が 2 つあります。`--no-as-needed` を付けずにコンパイルすると、実行時に `module 'OCESQLConnect' not found` で止まります。`FETCH` で受け取る項目を `COMP-3` にすると `*** buffer overflow detected ***` で落ちます。いったん普通の `PIC S9(n)` で受け取り、`MOVE` で移します。

### COBOL の計算を Python から呼ぶ

> 長く使ってきた計算を書き直さずに部品にし、画面や API は Python で作る。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. LOAN.
DATA DIVISION.
LINKAGE SECTION.
01 PRINCIPAL     PIC 9(9).                *> 借りる金額
01 YEAR-RATE     PIC 9V9(5).              *> 年利
01 MONTHS        PIC 9(3).
01 PAYMENT       PIC 9(9).                *> 毎月の返済額（結果）
PROCEDURE DIVISION USING PRINCIPAL YEAR-RATE MONTHS PAYMENT.
    IF PRINCIPAL IS NOT NUMERIC OR MONTHS = 0
        MOVE 1 TO RETURN-CODE
        GOBACK
    END-IF
    COMPUTE PAYMENT = PRINCIPAL * FUNCTION ANNUITY(YEAR-RATE / 12, MONTHS)
    MOVE 0 TO RETURN-CODE
    GOBACK.
```

`-x` の代わりに `-m` を付けると、実行ファイルではなく共有ライブラリになります。[Python](/entries/python/) からは、標準ライブラリの `ctypes` で読み込みます。

```sh
cobc -m loan.cob       # loan.so ができる
```

```python
import ctypes
from decimal import Decimal

ctypes.CDLL("libcob.so.4", mode=ctypes.RTLD_GLOBAL).cob_init(0, None)  # 実行環境の準備
loan = ctypes.CDLL("./loan.so").LOAN


def monthly(principal: int, rate: Decimal, months: int) -> int:
    payment = ctypes.create_string_buffer(9)
    code = loan(
        f"{principal:09}".encode(),             # PIC 9(9)    → b"030000000"
        f"{int(rate * 100_000):06}".encode(),   # PIC 9V9(5)  → b"001250"
        f"{months:03}".encode(),                # PIC 9(3)    → b"420"
        payment,
    )
    if code != 0:
        raise ValueError("金額か回数が正しくありません")
    return int(payment.raw)


print(monthly(30_000_000, Decimal("0.0125"), 420))  # 88225
print(monthly(3_000_000, Decimal("0.018"), 60))     # 52321
```

COBOL の引数は参照渡しで、`PIC 9(9)` の中身は 9 バイトの数字です。Python の側で同じ長さの `bytes` を作れば、そのまま渡せます。小数点の `V` はデータには入らないので、`0.0125` は `001250` になります。`ANNUITY` は、元利均等返済で毎回払う割合を返す組み込み関数です。戻り値 `RETURN-CODE` は、`ctypes` の関数の戻り値として届きます。

長さを確かめる仕組みはなく、`bytes` が短いと隣のメモリを読みます。`f"{principal:09}"` は 10 桁の数をそのまま 10 文字にするので、渡す前に桁数も調べます。もう 1 つ、呼ばれる側を `GOBACK` ではなく `STOP RUN` で終えると、Python ごと終了します。試すと、何も表示されず、終了コードは 0 でした。

### z/OS の JCL から動かす

> 同じプログラムを直さずに、起動する側の指定だけで読むファイルを切り替える。

メインフレームの COBOL は、JCL（ジョブ制御言語）で起動します。次の `salessum.cob` では、`ASSIGN TO` に引用符のない名前 `SALESIN` を書いています。これはファイル名ではなく、外から割り当てるための名前です。

```cobol
       IDENTIFICATION DIVISION.
       PROGRAM-ID. SALESSUM.
       ENVIRONMENT DIVISION.
       INPUT-OUTPUT SECTION.
       FILE-CONTROL.
           SELECT SALES-FILE ASSIGN TO SALESIN.
       DATA DIVISION.
       FILE SECTION.
       FD SALES-FILE.
       01 SALES-REC.
          05 BRANCH     PIC X(6).
          05 YEN        PIC 9(6).
       WORKING-STORAGE SECTION.
       01 EOF-FLAG      PIC X    VALUE "N".
       01 TOTAL         PIC 9(9) VALUE 0.
       PROCEDURE DIVISION.
           OPEN INPUT SALES-FILE
           PERFORM UNTIL EOF-FLAG = "Y"
               READ SALES-FILE
                   AT END MOVE "Y" TO EOF-FLAG
                   NOT AT END
                       IF YEN IS NUMERIC
                           ADD YEN TO TOTAL
                       ELSE
                           DISPLAY "BAD RECORD: " SALES-REC
                           MOVE 4 TO RETURN-CODE
                       END-IF
               END-READ
           END-PERFORM
           CLOSE SALES-FILE
           DISPLAY "TOTAL " TOTAL
           GOBACK.
```

z/OS では、JCL の `DD` 文がこの名前にデータセットを結び付けます（この JCL は実行していません）。

```text
//DAILY    JOB  CLASS=A,MSGCLASS=X
//STEP1    EXEC PGM=SALESSUM
//STEPLIB  DD   DISP=SHR,DSN=SHOP.LOADLIB
//SALESIN  DD   DISP=SHR,DSN=SHOP.SALES.DAILY
//SYSOUT   DD   SYSOUT=*
//CHECK    IF   (STEP1.RC <= 4) THEN
//STEP2    EXEC PGM=MKREPORT
//STEPLIB  DD   DISP=SHR,DSN=SHOP.LOADLIB
//         ENDIF
```

GnuCOBOL では、名前の前に `DD_` を付けた環境変数が同じ役目をします。12 バイトのレコードが改行なしで並ぶ `sales.dat` を読ませます。

```sh
cobc -x -std=ibm salessum.cob
printf 'TOKYO 001200OSAKA 00A300TOKYO 000800' > sales.dat
DD_SALESIN=sales.dat ./salessum ; echo "RC=$?"
# BAD RECORD: OSAKA 00A300
# TOTAL 000002000
# RC=4
```

シェルスクリプトならファイル名を引数で渡しますが、JCL では、使うファイル、動かす順番、前の手順が失敗したときの扱いをまとめてプログラムの外に書きます。プログラムは `RETURN-CODE` で結果を返し、次の手順へ進むかどうかは JCL が決めます。慣習として `0` は正常、`4` は警告、`8` 以上はエラーです。文字コードは同じではありません。メインフレームの EBCDIC では数字が英字より後ろに来るので、`SORT` の並びが手元と変わります。
