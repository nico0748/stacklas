---
intro: COBOL の基本文法を、手を動かしながら上から順に読めるようにまとめています。オープンソースの GnuCOBOL で動作を確認しており、各コードは .cob ファイルに保存して cobc -x でコンパイルすれば実行できます。読みやすさのために自由形式（先頭行の >>SOURCE FORMAT FREE）で書いていますが、メインフレームの現場で使う固定形式との違いも説明します。
requires: GnuCOBOL 3.2 以降（COBOL 2014 の自由形式と組み込み関数を使うため）
playground: https://www.jdoodle.com/execute-cobol-online
resources:
  - { label: GnuCOBOL 公式サイト, url: https://gnucobol.sourceforge.io/ }
  - { label: GnuCOBOL Programmer's Guide, url: https://gnucobol.sourceforge.io/guides.html }
  - { label: IBM Enterprise COBOL for z/OS ドキュメント, url: https://www.ibm.com/support/pages/enterprise-cobol-zos-documentation-library }
  - { label: Open Mainframe Project COBOL Programming Course, url: https://github.com/openmainframeproject/cobol-programming-course }
---

### はじめの一歩

`hello.cob` を作ってコンパイル・実行します。`DISPLAY` は画面に表示する文で、各文はピリオド（`.`）で終わります。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. HELLO.
PROCEDURE DIVISION.
    DISPLAY "Hello, World!"
    DISPLAY "こんにちは、COBOL"
    STOP RUN.
```

```sh
cobc -x hello.cob     # 実行ファイル hello を作る（-x は実行形式）
./hello
cobc -x -free a.cob   # 先頭の >>SOURCE 行の代わりにオプションで自由形式を指定してもよい
```

予約語は大文字で書くのが伝統ですが、小文字でも動きます。`*>` から行末まではコメントです。

### プログラムの構成

COBOL のプログラムは 4 つの部（DIVISION）からなり、順番が決まっています。処理は「段落」（名前とピリオドで区切ったまとまり）に分けて書きます。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.             *> 見出し部: プログラム名など
PROGRAM-ID. STRUCTURE-DEMO.
ENVIRONMENT DIVISION.                *> 環境部: 使うファイルなど（なければ省略可）
DATA DIVISION.                       *> データ部: 変数の定義
WORKING-STORAGE SECTION.
01 WS-NAME        PIC X(10) VALUE "COBOL".
PROCEDURE DIVISION.                  *> 手続き部: 処理
MAIN-PARA.
    PERFORM GREET-PARA               *> 段落を呼び出す
    STOP RUN.
GREET-PARA.
    DISPLAY "HELLO, " WS-NAME "!".     *> HELLO, COBOL     !（PIC X(10) の残りは空白）
```

```text
固定形式（メインフレームで標準の書き方）の桁の使い方
 1-6 桁   : 一連番号（空白でよい）
 7 桁     : 標識領域（* ならコメント行、- なら継続行）
 8-11 桁  : A 領域（DIVISION・SECTION・段落名・01 などのレベル番号）
 12-72 桁 : B 領域（文。DISPLAY や MOVE など）
 73 桁以降: 無視される
```

IBM のメインフレーム（Enterprise COBOL）では固定形式が必須です。既存のソースを読むときは、桁位置に意味があることを覚えておきます。

### データ定義と PICTURE 句

変数は DATA DIVISION にまとめて定義します。`PIC`（PICTURE）句で桁数と種類を決め、`9` は数字、`X` は文字、`V` は小数点の位置、`S` は符号を表します。レベル番号で項目を入れ子にでき、まとめて扱える「集団項目」になります。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. DATA-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 WS-COUNT       PIC 9(3)      VALUE 7.        *> 3 桁の整数
01 WS-PRICE       PIC 9(5)V99   VALUE 1234.5.   *> 整数 5 桁・小数 2 桁
01 WS-BALANCE     PIC S9(5)     VALUE -42.      *> 符号付き
01 WS-NAME        PIC X(8)      VALUE "ANN".    *> 8 バイトの文字
01 WS-TOTAL       PIC 9(7)V99   COMP-3 VALUE 0. *> パック 10 進数（計算向けの内部形式）
01 WS-CUSTOMER.                                 *> 集団項目
   05 CUST-ID     PIC 9(4)      VALUE 1001.
   05 CUST-NAME   PIC X(10)     VALUE "BOB".
   05 CUST-RANK   PIC X         VALUE "A".
01 WS-PRICE-OUT   PIC ZZ,ZZ9.99.                *> 表示用の編集項目（前ゼロを空白に）
PROCEDURE DIVISION.
    DISPLAY "[" WS-COUNT "]"                    *> [007]（数字項目は前ゼロ付き）
    DISPLAY "[" WS-NAME "]"                     *> [ANN     ]（後ろは空白で埋まる）
    DISPLAY "[" WS-BALANCE "]"                  *> [-00042]
    MOVE WS-PRICE TO WS-PRICE-OUT
    DISPLAY "[" WS-PRICE-OUT "]"                *> [ 1,234.50]
    DISPLAY "[" WS-CUSTOMER "]"                 *> [1001BOB       A]（集団項目は連結された文字列）
    DISPLAY CUST-NAME " " CUST-RANK             *> BOB        A
    DISPLAY FUNCTION LENGTH(WS-CUSTOMER)        *> 15（バイト数）
    STOP RUN.
```

`PIC X(n)` の n はバイト数です。UTF-8 の日本語は 1 文字 3 バイトなので、全角文字を入れるときは桁数に余裕を持たせるか、メインフレームでは `PIC N`（各国語文字）を使います。

### 代入と計算

値の代入は `MOVE 値 TO 変数` です。計算は `ADD` / `SUBTRACT` / `MULTIPLY` / `DIVIDE` の文か、式をそのまま書ける `COMPUTE` を使います。`ROUNDED` で四捨五入、`ON SIZE ERROR` で桁あふれを検出できます。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. CALC-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 A            PIC 9(3)     VALUE 7.
01 B            PIC 9(3)     VALUE 2.
01 RESULT       PIC 9(5)V99.
01 Q            PIC 9(3).
01 R            PIC 9(3).
01 SMALL        PIC 9(2).
01 OUT          PIC Z(4)9.99.
PROCEDURE DIVISION.
    ADD A TO B                         *> B = B + A
    DISPLAY B                          *> 009
    SUBTRACT 1 FROM B                  *> B = B - 1
    MULTIPLY 3 BY B                    *> B = B * 3
    DISPLAY B                          *> 024
    DIVIDE 7 INTO 50 GIVING Q REMAINDER R
    DISPLAY Q " " R                    *> 007 001

    COMPUTE RESULT = (A + 3) * 1.5 / 4  *> 式で書ける
    MOVE RESULT TO OUT
    DISPLAY OUT                        *>     3.75
    COMPUTE RESULT ROUNDED = 10 / 3
    MOVE RESULT TO OUT
    DISPLAY OUT                        *>     3.33

    MOVE 1234 TO SMALL                 *> 上位桁は切り捨てられる
    DISPLAY SMALL                      *> 34
    COMPUTE SMALL = 99 + 1
        ON SIZE ERROR DISPLAY "桁あふれ"   *> 桁あふれ
    END-COMPUTE
    STOP RUN.
```

COBOL の数値は 10 進数のまま正確に計算されるので、`0.1 + 0.2` のような浮動小数点の誤差が出ません。金額計算に長く使われてきた理由の 1 つです。

### 文字列の操作

文字列の連結は `STRING`、区切り文字での分割は `UNSTRING`、文字の数え上げや置換は `INSPECT` を使います。`変数(開始:長さ)` で一部を取り出せます（部分参照）。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. STRING-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 FIRST-NAME   PIC X(10) VALUE "Grace".
01 LAST-NAME    PIC X(10) VALUE "Hopper".
01 FULL-NAME    PIC X(30).
01 CSV-LINE     PIC X(20) VALUE "1001,ANN,TOKYO".
01 F-ID         PIC X(5).
01 F-NAME       PIC X(10).
01 F-CITY       PIC X(10).
01 TEXT-1       PIC X(20) VALUE "BANANA".
01 CNT          PIC 9(2)  VALUE 0.
PROCEDURE DIVISION.
    STRING FIRST-NAME DELIMITED BY SPACE      *> 空白の手前まで
           " "        DELIMITED BY SIZE       *> 全体
           LAST-NAME  DELIMITED BY SPACE
           INTO FULL-NAME
    END-STRING
    DISPLAY FULL-NAME                          *> Grace Hopper

    UNSTRING CSV-LINE DELIMITED BY ","
        INTO F-ID F-NAME F-CITY
    END-UNSTRING
    DISPLAY F-NAME "/" F-CITY                  *> ANN       /TOKYO

    INSPECT TEXT-1 TALLYING CNT FOR ALL "A"    *> A の数を数える
    DISPLAY CNT                                *> 03
    INSPECT TEXT-1 REPLACING ALL "A" BY "O"
    DISPLAY TEXT-1(1:6)                        *> BONONO（1 文字目から 6 文字）

    DISPLAY FUNCTION UPPER-CASE(FIRST-NAME)    *> GRACE
    DISPLAY "[" FUNCTION TRIM(LAST-NAME) "]"   *> [Hopper]
    STOP RUN.
```

### 条件分岐

`IF ... ELSE ... END-IF` と、複数の条件を並べる `EVALUATE` を使います。レベル番号 `88` の「条件名」を定義すると、値の意味を名前で判定できます。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. IF-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 SCORE        PIC 9(3) VALUE 72.
01 DAY-CODE     PIC X(3) VALUE "SAT".
   88 WEEKEND   VALUE "SAT" "SUN".           *> 条件名
   88 WEEKDAY   VALUE "MON" "TUE" "WED" "THU" "FRI".
01 STATUS-FLAG  PIC X VALUE "N".
   88 IS-DONE   VALUE "Y".
PROCEDURE DIVISION.
    IF SCORE >= 80
        DISPLAY "A"
    ELSE
        IF SCORE >= 60
            DISPLAY "B"                       *> B
        ELSE
            DISPLAY "C"
        END-IF
    END-IF

    EVALUATE TRUE
        WHEN SCORE >= 90         DISPLAY "大"
        WHEN SCORE >= 50         DISPLAY "中"  *> 中
        WHEN OTHER               DISPLAY "小"
    END-EVALUATE

    EVALUATE SCORE
        WHEN 0 THRU 59    DISPLAY "不合格"     *> 範囲は THRU
        WHEN 60 THRU 100  DISPLAY "合格"       *> 合格
    END-EVALUATE

    IF WEEKEND
        DISPLAY "週末"                         *> 週末
    END-IF
    SET IS-DONE TO TRUE                        *> STATUS-FLAG に "Y" が入る
    IF IS-DONE AND SCORE NOT < 60
        DISPLAY "完了: " STATUS-FLAG           *> 完了: Y
    END-IF
    STOP RUN.
```

### ループ（PERFORM）

繰り返しはすべて `PERFORM` で書きます。段落を呼び出す形と、`PERFORM ... END-PERFORM` の間に処理を書くインライン形式があります。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. LOOP-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 I            PIC 9(2).
01 N            PIC 9(2) VALUE 0.
01 TOTAL        PIC 9(4) VALUE 0.
PROCEDURE DIVISION.
MAIN-PARA.
    PERFORM SHOW-LINE 2 TIMES                 *> 段落を 2 回実行

    PERFORM VARYING I FROM 1 BY 1 UNTIL I > 3 *> for 文に相当
        DISPLAY "I = " I                      *> I = 01 / I = 02 / I = 03
    END-PERFORM

    PERFORM UNTIL N >= 3                      *> while 文に相当
        ADD 1 TO N
    END-PERFORM
    DISPLAY "N = " N                          *> N = 03

    PERFORM ADD-UP VARYING I FROM 1 BY 1 UNTIL I > 10
    DISPLAY "合計 " TOTAL                     *> 合計 0055
    STOP RUN.

SHOW-LINE.
    DISPLAY "----------".

ADD-UP.
    ADD I TO TOTAL.
```

`UNTIL` の条件はループの前に判定されます。後で判定したいときは `PERFORM WITH TEST AFTER UNTIL ...` と書きます。

### 表（OCCURS）

同じ形の項目を並べた配列は `OCCURS` で定義し、「表」と呼びます。添字は 1 から始まります。`INDEXED BY` で指標を付けると、`SEARCH` で表を検索できます。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. TABLE-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 PRICE-TABLE.
   05 PRICE-ENTRY OCCURS 3 TIMES INDEXED BY IDX.
      10 ITEM-CODE   PIC X(4).
      10 ITEM-PRICE  PIC 9(5).
01 I               PIC 9.
01 TOTAL           PIC 9(6) VALUE 0.
01 OUT             PIC ZZZ,ZZ9.
PROCEDURE DIVISION.
    MOVE "A001" TO ITEM-CODE(1)   MOVE 1200 TO ITEM-PRICE(1)
    MOVE "B002" TO ITEM-CODE(2)   MOVE 300  TO ITEM-PRICE(2)
    MOVE "C003" TO ITEM-CODE(3)   MOVE 4500 TO ITEM-PRICE(3)

    PERFORM VARYING I FROM 1 BY 1 UNTIL I > 3
        ADD ITEM-PRICE(I) TO TOTAL
    END-PERFORM
    MOVE TOTAL TO OUT
    DISPLAY "合計 " OUT                        *> 合計   6,000

    SET IDX TO 1
    SEARCH PRICE-ENTRY                         *> 先頭から順に探す
        AT END DISPLAY "見つかりません"
        WHEN ITEM-CODE(IDX) = "B002"
            DISPLAY "B002 は " ITEM-PRICE(IDX) " 円" *> B002 は 00300 円
    END-SEARCH
    STOP RUN.
```

### サブプログラムの呼び出し

ほかのプログラムは `CALL` で呼び出し、`USING` で引数を渡します。呼ばれる側は `LINKAGE SECTION` で受け取る項目を定義します。既定では参照渡しなので、呼ばれた側での変更が呼び出し元に反映されます。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. MAIN-PROG.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 PRICE        PIC 9(5)  VALUE 1000.
01 TAX-RATE     PIC 9V99  VALUE 0.10.
01 WITH-TAX     PIC 9(6).
PROCEDURE DIVISION.
    CALL "CALC-TAX" USING PRICE TAX-RATE WITH-TAX
    DISPLAY "税込 " WITH-TAX                   *> 税込 001100
    STOP RUN.
END PROGRAM MAIN-PROG.

IDENTIFICATION DIVISION.
PROGRAM-ID. CALC-TAX.
DATA DIVISION.
LINKAGE SECTION.                               *> 呼び出し元から受け取る項目
01 L-PRICE      PIC 9(5).
01 L-RATE       PIC 9V99.
01 L-RESULT     PIC 9(6).
PROCEDURE DIVISION USING L-PRICE L-RATE L-RESULT.
    COMPUTE L-RESULT ROUNDED = L-PRICE * (1 + L-RATE)
    GOBACK.                                    *> 呼び出し元に戻る
END PROGRAM CALC-TAX.
```

```sh
cobc -x main.cob                    # 1 ファイルに複数のプログラムを書いた場合
cobc -x main.cob calctax.cob        # 別ファイルのサブプログラムとまとめて 1 つの実行ファイルにする
cobc -m -o CALC-TAX.so calctax.cob  # 実行時に読み込むモジュールにする（名前は PROGRAM-ID に合わせる）
```

レコードの形（集団項目の定義）は「コピー句」として別ファイルにし、`COPY 名前.` で複数のプログラムに取り込むのが一般的です。

### ファイル処理

COBOL の得意分野はレコード単位のファイル処理です。ENVIRONMENT DIVISION でファイルを割り当て、`FD` でレコードの形を定義し、`OPEN` / `READ` / `WRITE` / `CLOSE` で読み書きします。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. FILE-DEMO.
ENVIRONMENT DIVISION.
INPUT-OUTPUT SECTION.
FILE-CONTROL.
    SELECT SALES-FILE ASSIGN TO "sales.txt"
        ORGANIZATION IS LINE SEQUENTIAL        *> 1 行 1 レコードのテキスト
        FILE STATUS IS WS-STATUS.
DATA DIVISION.
FILE SECTION.
FD SALES-FILE.
01 SALES-REC.
   05 S-CODE    PIC X(4).
   05 S-AMOUNT  PIC 9(6).
WORKING-STORAGE SECTION.
01 WS-STATUS    PIC XX.
01 WS-EOF       PIC X VALUE "N".
   88 EOF       VALUE "Y".
01 WS-TOTAL     PIC 9(8) VALUE 0.
01 WS-COUNT     PIC 9(4) VALUE 0.
PROCEDURE DIVISION.
    OPEN OUTPUT SALES-FILE                      *> 書き込み用に開く
    MOVE "A001001200" TO SALES-REC   WRITE SALES-REC
    MOVE "B002000300" TO SALES-REC   WRITE SALES-REC
    MOVE "C003004500" TO SALES-REC   WRITE SALES-REC
    CLOSE SALES-FILE

    OPEN INPUT SALES-FILE                       *> 読み込み用に開く
    IF WS-STATUS NOT = "00"
        DISPLAY "OPEN 失敗: " WS-STATUS
        STOP RUN
    END-IF
    PERFORM UNTIL EOF
        READ SALES-FILE
            AT END SET EOF TO TRUE              *> ファイルの終わり
            NOT AT END
                ADD 1 TO WS-COUNT
                ADD S-AMOUNT TO WS-TOTAL
                DISPLAY S-CODE ": " S-AMOUNT    *> A001: 001200 など
        END-READ
    END-PERFORM
    CLOSE SALES-FILE
    DISPLAY WS-COUNT " 件 合計 " WS-TOTAL       *> 0003 件 合計 00006000
    STOP RUN.
```

メインフレームでは、ファイル名をプログラムに直接書かず、JCL（ジョブ制御言語）の DD 文でデータセットを割り当てます。`FILE STATUS` の値（`"00"` は正常、`"10"` はファイルの終わり、`"35"` はファイルがない など）で結果を確認する習慣を付けます。

### 組み込み関数

`FUNCTION 関数名(引数)` の形で、日付・数値変換・集計などの関数を使えます。

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. FUNC-DEMO.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 WS-NOW       PIC X(21).
01 WS-NUM       PIC S9(5)V99.
01 WS-DAYS      PIC S9(7).
01 OUT          PIC -ZZZ9.99.
PROCEDURE DIVISION.
    MOVE FUNCTION CURRENT-DATE TO WS-NOW
    DISPLAY "今日: " WS-NOW(1:8)                    *> 今日: 20261212 のような YYYYMMDD

    COMPUTE WS-NUM = FUNCTION NUMVAL(" -12.50 ")    *> 文字列を数値に変換
    MOVE WS-NUM TO OUT
    DISPLAY OUT                                     *> -  12.50（- の位置は固定）

    DISPLAY FUNCTION MAX(3 9 4) " " FUNCTION MIN(3 9 4)  *> 9 3
    DISPLAY FUNCTION MOD(17 5)                      *> 000000002
    DISPLAY FUNCTION REVERSE("ABC")                 *> CBA

    COMPUTE WS-DAYS = FUNCTION INTEGER-OF-DATE(20261225)
                    - FUNCTION INTEGER-OF-DATE(20260401)  *> 日付の差（日数）
    DISPLAY WS-DAYS                                 *> +0000268
    STOP RUN.
```

### 練習問題

5 人分の点数を表に入れ、合計・平均（小数 1 桁に四捨五入）・最高点・60 点以上の人数を表示するプログラムを書いてみましょう。点数は 78, 52, 91, 66, 45 とします。

<details>
<summary>解答例</summary>

```cobol
>>SOURCE FORMAT FREE
IDENTIFICATION DIVISION.
PROGRAM-ID. SCORES.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 SCORE-VALUES  PIC X(15) VALUE "078052091066045".
01 SCORE-TABLE REDEFINES SCORE-VALUES.         *> 同じ領域を表として見る
   05 SCORE      PIC 9(3) OCCURS 5 TIMES.
01 I             PIC 9.
01 TOTAL         PIC 9(4) VALUE 0.
01 HIGHEST       PIC 9(3) VALUE 0.
01 PASSED        PIC 9    VALUE 0.
01 AVERAGE       PIC 9(3)V9.
01 AVG-OUT       PIC ZZ9.9.
PROCEDURE DIVISION.
    PERFORM VARYING I FROM 1 BY 1 UNTIL I > 5
        ADD SCORE(I) TO TOTAL
        IF SCORE(I) > HIGHEST
            MOVE SCORE(I) TO HIGHEST
        END-IF
        IF SCORE(I) >= 60
            ADD 1 TO PASSED
        END-IF
    END-PERFORM
    COMPUTE AVERAGE ROUNDED = TOTAL / 5
    MOVE AVERAGE TO AVG-OUT
    DISPLAY "合計 " TOTAL                *> 合計 0332
    DISPLAY "平均 " AVG-OUT              *> 平均  66.4
    DISPLAY "最高 " HIGHEST              *> 最高 091
    DISPLAY "合格 " PASSED " 人"         *> 合格 3 人
    STOP RUN.
```

</details>
