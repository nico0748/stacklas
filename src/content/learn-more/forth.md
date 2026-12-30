---
can:
  - { text: 「cart pay -> paid」と書くだけで動く、業務の言葉に寄せた小さな言語を作れる, see: 注文の状態遷移を表で書く }
  - { text: if や for にあたる制御構文を、処理系に手を入れずに自分で増やせる, see: 制御構文と検査を自分で作る }
  - { text: 組み合わせを試して後戻りする探索を、2 つのワードを足すだけで書ける, see: 呼び出し元の残りを何度も実行する }
  - { text: ファイルの中身をバイト単位で読み、壊れている場所を見つけられる, see: PNG の中身をチャンクごとに調べる }
  - { text: マイコンのプログラムを、止めも書き込み直しもせずに端末から変えられる, see: 点滅を止めずに Pico を書き換える }
checked: Gforth 1.0.2（ソースからビルド）と 0.7.3（Ubuntu 24.04 のパッケージ）の両方で実行。SQLite は 3.45。zeptoforth の例は実機がないため動かしておらず、1.9.1 の公式文書とソースで書き方を確かめた
---

## この言語ならではの書き方

### ソースの続きを自分で読むワード

> `//` のコメントや、まとめて番号を振る宣言を、文法をいじらず数行で足す。

```text
: //  ( -- )  10 parse 2drop ;  immediate    \ 行の終わりまで読んで捨てる
2 3 + .  // ここはもうコメント
\ 出力: 5

: enums: ( "名前 名前 …" -- )
  0 begin  >in @ parse-name nip  while       \ 行に名前が残っている間
    >in !  dup constant  1+                  \ 読む位置を戻し、constant に読ませる
  repeat  2drop ;

enums: todo doing finished
doing . finished .
\ 出力: 1 2
```

Forth には、プログラム全体を解析する文法がありません。空白までの 1 語を取り出して実行する、を繰り返すだけです。動き出したワードは、`parse` や `parse-name` でソースの続きを自分で読めます。`:` や `constant` が後ろの名前を受け取るのも、`(` や `\` がコメントになるのも同じ仕組みです。`>in` は行のどこまで読んだかを持つ変数なので、覚えておいて書き戻すと、同じ名前をもう一度読めます。

読む範囲はワードが決めるので、`enums:` の行の後ろにコメントは書けません。

```text
enums: low high  // 2 段階
2 .
\ 出力: 3
```

`//` も `2` も `段階` も、続きの番号を持つ名前として定義されました。語は先に辞書で探し、なければ数として読むため、`2` はもう 2 ではありません（Gforth 1.0 は `defined literal 2 as word` と警告します）。

### コンパイルの途中で計算する

> 計算や環境の調査を定義するときに済ませ、結果だけをワードに残す。

```text
: day-ms ( -- n )  [ 24 60 * 60 * 1000 * ] literal ;
see day-ms
\ 出力（Gforth 1.0）:
\ : day-ms
\   #86400000 ;

cell 8 = [if]
  : hash-seed ( -- n )  $CBF29CE484222325 ;    \ 1 セルが 64 ビットのとき
[else]
  : hash-seed ( -- n )  $811C9DC5 ;
[then]

: built-by ( -- )  [ s" USER" getenv ] sliteral type ;   \ 作ったときの値が残る
```

Forth の処理系は、語をその場で実行する「解釈」と、定義に書き足す「コンパイル」の 2 つの状態を行き来します。`:` でコンパイルに入り、`;` で戻ります。`[` は一時的に解釈へ戻し、`]` でまた続けます。`literal` は、そのときスタックにある値を、定義の中の定数として埋め込みます。計算のための別の言語は要らず、いつものワードがそのまま使えます。`[if]` も、条件が偽なら `[else]` までソースを読み飛ばすだけの普通のワードです。

どちらの状態で動くワードかを取り違えると、思わぬ所を読みます。

```text
: star  char * emit ;       \ char は定義の中では、実行のときに次の語を読む
: star2  [char] * emit ;    \ [char] は今すぐ次の語を読む
star2
\ 出力: *
1 star A
\ 出力: A
```

`star` の中の `*` は文字ではなく掛け算として入り、実行時に読んだ `A` のコードに 1 を掛けて表示しています。

### 制御構文と検査を自分で作る

> 「n 回」の繰り返しや、開発中だけ動く検査を、組み込みと同じ形で足す。

```text
: unless ( f -- )  postpone 0= postpone if ;  immediate
: times ( n -- )  0 postpone literal postpone ?do ;  immediate

: check-stock ( n -- )  unless ." 品切れ" else ." 在庫あり" then ;
0 check-stock  3 check-stock
\ 出力: 品切れ在庫あり
: line ( n -- )  times ." -" loop ;
5 line
\ 出力: -----
```

`immediate` を付けたワードは、コンパイル中でもその場で実行されます。`if` や `?do` もこの種類のワードです。`postpone if` は「今ではなく、`unless` が使われたときに `if` を働かせる」という意味です。`0=` のような普通のワードに付けると、使われた側の定義に `0=` を書き足します。`if` が残す「飛び先はあとで埋める」という目印もそのまま残るので、`else` と `then` を続けられます。`loop` も同じです。

本体に何をコンパイルするかも、`if` で選べます。

```text
true constant debug

: ensure" ( f "message" -- )
  [char] " parse                       \ 次の " までを、いま読む
  debug if
    2>r  postpone 0= postpone if
    2r>  postpone sliteral postpone type  -99 postpone literal postpone throw
    postpone then
  else  2drop postpone drop  then ;  immediate

: half ( n -- n/2 )  dup 1 and 0= ensure" 偶数を渡してください"  2/ ;
10 half .
\ 出力: 5
7 ' half catch . drop
\ 出力: 偶数を渡してください-99
```

`debug` を `false` にして読み込み直すと、`see half` に残るのは `dup 1 and 0= drop 2/` だけです。文字列も分岐も入りません。値を受け取って計算するだけなら普通のワードで足ります。`immediate` は、後ろに続くコードの扱いを変えたいときに使います。

### 単位と構造体を定義ワードで作る

> `2 hours 30 mins +` という書き方も、メモリの区画の名前も、1 行の部品で用意する。

```text
: unit: ( n "name" -- )  create ,  does> ( n addr -- n' )  @ * ;
1 unit: secs   60 unit: mins   3600 unit: hours
2 hours 30 mins + .
\ 出力: 9000

: part: ( offset size "name" -- offset' )
  create  over , +                     \ 今の位置を覚え、次の位置を残す
  does> ( addr -- addr' )  @ + ;       \ 実行すると、アドレスに位置を足す

0  cell part: >qty
   cell part: >price
constant /item                         \ 1 件分の大きさ

create cart  3 , 120 ,  1 , 980 ,      \ 2 件分のデータ
: subtotal ( item -- yen )  dup >qty @  swap >price @ * ;
cart subtotal .   cart /item + subtotal .
\ 出力: 360 980
```

`create` で作ったワードは自分のデータのアドレスを積み、`does>` の後ろがそれを使って動きます。`hours` は 3600 という数ではなく、スタックの数を 3600 倍する動詞になります。数の後ろに置くだけで単位に読めるのは、演算子を後ろに書く言語だからです。

構造体も言語の機能ではありません。`0` から始めて大きさを足していき、途中の位置を名前に覚えさせています。`>price` は「アドレスに 8 を足す」ワードでしかなく、型の検査はありません。`cart` ではない数を渡しても、そのまま足して読みに行きます。Forth-2012 には同じ働きの `+field` と、囲んで書く `begin-structure` があります。

## 一歩進んだ記法

### ワードを値として渡す ' と defer

> 合計も最大値も 1 つの繰り返しで済ませ、出力先はあとから差し替える。

```text
: each ( addr n xt -- )
  -rot cells bounds ?do
    i @ swap dup >r execute r>         \ xt を退避して、下の値を見せる
  cell +loop drop ;

create sales  120 , 45 , 300 , 80 ,
0 sales 4 ' + each .                   \ 出力: 545
0 sales 4 ' max each .                 \ 出力: 300
0 sales 4  :noname ( n x -- n' ) 100 >= if 1+ then ;  each .
\ 出力: 2
```

`'` は次のワードを実行せず、呼び出すための値（実行トークン、xt）を積みます。`each` は、渡されたワードから下のスタックがそのまま見えるようにしています。そのため `+` を渡すだけで、最初に置いた `0` に足し込まれていきます。途中の結果を入れる変数も、変数を包んだ関数も要りません。`:noname` は、名前を付けずに定義して xt を残します。

先に使い、中身をあとで決めるときは `defer` です。

```text
defer report ( n -- )
: watch ( n -- )  dup 100 > if report else drop then ;

:noname ( n -- )  ." 超過 " 100 - . ;  is report
150 watch                              \ 出力: 超過 50

variable calls   0 calls !
action-of report                       \ 今の中身を取っておく
:noname ( n -- )  drop 1 calls +! ;  is report
50 watch  150 watch  200 watch  calls @ .   \ 出力: 2
is report                              \ 元に戻す
```

普通のワードは、同じ名前で定義し直しても、すでにコンパイルされた `watch` の中では古いままです。`defer` で作ったワードは呼ばれるたびに中身をたどるので、`is` で差し替えると使っている側もすべて変わります。

### 小数を使わない計算 */

> 割合や単位の換算を、途中の桁あふれを防ぎながら整数だけで済ませる。

```text
1000 355 113 */ .                      \ 出力: 3141（1000 × 円周率）
4000000000000000000 3 4 */ .           \ 出力: 3000000000000000000
4000000000000000000 3 * 4 / .          \ 出力: -1611686018427387904（桁あふれ）

\ マイコンの温度センサー: 12 ビットの読み取り値 → mV → 0.01 度単位
: mv ( raw -- mv )  3300 4096 */ ;
: centi ( mv -- c )  706 - 100000 1721 */  2700 swap - ;
: .centi ( c -- )
  dup abs 0 <#  # # [char] . hold #s  rot sign  #> type space ;

891 mv centi .centi                    \ 出力: 20.61
960 mv centi .centi                    \ 出力: -11.93
```

`a b c */` は `a × b ÷ c` を、途中の積だけ 2 倍の桁数で計算します。先に割ると端数が消え、先に掛けると桁があふれる、という整数計算の悩みを 1 語で避けられます。小数の代わりに分数を掛けるのが Forth の流儀で、`355 113` は円周率を小数 6 桁まで表します。小数点は、表示のときに下から 2 桁目へ差し込みます。浮動小数点の回路がないマイコンでも、同じ書き方で動きます。

Gforth の割り算は、端数を負の側へ切り捨てます。0 へ向かって切り捨てる C とは、負の数で答えが変わります。

```text
-7 2 / .   -7 2 mod .                  \ 出力: -4 1（C なら -3 と -1）
-7 s>d 2 sm/rem . .                    \ 出力: -3 -1
```

標準はどちらの丸めも認めています。処理系によらず決めたいときは、負の側なら `fm/mod`、0 の側なら `sm/rem` と書き分けます。

### 呼び出し元の残りを何度も実行する

> 戻り先をスタックから取り出し、「条件に合わなければ後戻り」を普通のワードにする。

```text
: enter ( addr -- )  >r ;                    \ addr の続きを実行して戻る
: upto ( n -- i )                            \ 1〜n を順に積み、残りを実行させる
  r> { n rest }  n 1+ 1 ?do  i rest enter  loop ;
: only-if ( f -- )  0= if  r> drop  then ;   \ 偽なら呼び出し元の残りを捨てる

: squares ( n -- )  upto  dup * . ;
5 squares
\ 出力: 1 4 9 16 25

0 value aa   0 value bb   0 value cc
: triangles ( -- )                           \ 3 辺が整数の直角三角形を探す
  20 upto to aa   20 upto to bb   20 upto to cc
  aa bb <  aa aa * bb bb * + cc cc * =  and only-if
  aa . bb . cc . ." / " ;
triangles
\ 出力: 3 4 5 / 5 12 13 / 6 8 10 / 8 15 17 / 9 12 15 / 12 16 20 /
```

ワードを呼ぶと、戻り先のアドレスがリターンスタックに積まれます。`upto` はそれを `r>` で取り出し、`i` を変えながら何度もそこへ飛びます。呼び出し元から見ると、`upto` より後ろの行がまるごと繰り返しの本体になります。`only-if` は戻り先を 1 つ捨てるので、残りを飛ばして 1 つ前の `upto` に帰ります。3 重のループも `if` の入れ子も書かずに、総当たりの探索になりました。

標準は、戻り先がどんな形でスタックに入るかを決めていません。上のコードは Gforth の 3 種類の実行エンジン（`gforth`、`gforth-fast`、`gforth-itc`）で動きますが、ほかの処理系で動く保証はありません。残りの部分は何度も実行されるので、スタックに積んだ値は残りの中で使い切り、覚えておく値は `value` に入れます。

## 小さな実装例

### 注文の状態遷移を表で書く

> 仕様書の表に見えるソースから、動く判定と状態遷移図の両方を作る。

起きてよい変化を `状態 出来事 -> 次の状態` と 1 行ずつ書くと、判定ができ、Mermaid 形式の図も出るプログラムです。`order.fs` として保存します。

```text
8 constant max-events
variable #events   0 #events !
variable newest    0 newest !              \ 最後に作った状態
create event-names  max-events cells allot

: event ( "name" -- )                      \ 番号を返すワードを作る
  create  latest #events @ cells event-names + !
  #events @ ,  1 #events +!
  does> ( -- n )  @ ;

: stage ( "name" -- )                      \ 自分の表のアドレスを返すワードを作る
  create  here  latest ,  newest @ ,  newest !
  max-events 0 do  0 ,  loop ;             \ 出来事ごとの行き先。0 は「なし」

: slot ( stage event -- addr )  2 + cells + ;
: -> ( stage event "next" -- )  slot  ' execute swap ! ;
: .label ( addr -- )  @ name>string type ;
: .event ( n -- )  cells event-names + .label ;

event pay   event ship   event cancel
stage cart  stage paid   stage shipped   stage cancelled

cart  pay     -> paid
cart  cancel  -> cancelled
paid  ship    -> shipped
paid  cancel  -> cancelled

: fire ( stage event -- stage' )
  2dup slot @ ?dup if  nip nip exit  then
  ." 不可: " over .label ."  で " .event cr ;

: diagram ( -- )
  ." stateDiagram-v2" cr
  newest @ begin  ?dup while
    #events @ 0 ?do
      dup i slot @ ?dup if
        ."   " over .label ."  --> " .label ."  : " i .event cr
      then
    loop  cell+ @                          \ 1 つ前に作った状態へ
  repeat ;

cart pay fire  ship fire  cancel fire  .label cr
diagram
```

```sh
gforth order.fs -e bye
```

```text
不可: shipped で cancel
shipped
stateDiagram-v2
  paid --> shipped : ship
  paid --> cancelled : cancel
  cart --> paid : pay
  cart --> cancelled : cancel
```

表の 4 行は、設定ファイルでもコメントでもなく、上から実行される Forth のコードです。`cart` と `pay` が値を積み、`->` が後ろの `paid` を読んで表に書き込みます。表を読む処理を書いていないので、書き間違えた名前は、その行番号と一緒に処理系のエラーになります。`latest` は、最後に定義した名前を指す値です。それを覚えておくと、ワードの名前を表示に使えます。

### PNG の中身をチャンクごとに調べる

> 画像の構造と大きさを表示し、壊れた部分を検査用の値で見つける。

PNG ファイルは「チャンク」と呼ばれる区切りの列でできています。1 つずつ種類と長さを表示し、付いている検査値（CRC-32）が合うかを調べるコマンドです。`pnginfo.fs` として保存します。

```text
: crc-bit ( n -- n' )
  dup 1 and  swap 1 rshift  swap if  $EDB88320 xor  then ;
: fill-crcs ( -- )  256 0 do  i  8 0 do crc-bit loop  ,  loop ;
create crcs  fill-crcs                     \ 256 個の表を、読み込み中に作る

: crc32 ( addr n -- u )
  $FFFFFFFF -rot  bounds ?do
    i c@ over xor $FF and cells crcs + @   swap 8 rshift xor
  loop  $FFFFFFFF xor ;

: be32@ ( addr -- u )                      \ 上の桁から並ぶ 4 バイトを数にする
  0 swap  4 bounds do  8 lshift  i c@ or  loop ;

: .chunk ( addr -- )
  dup be32@ { chunk size }                 \ 長さ 4、種類 4、中身、CRC 4 バイト
  chunk 4 + 4 type  size 8 .r
  chunk 4 +  size 4 +  crc32   chunk 8 + size + be32@
  = if ."   ok" else ."   CRC 不一致" then
  chunk 4 + 4 s" IHDR" compare 0=  size 13 = and if
    space  chunk 8 + be32@ .  ." x "  chunk 12 + be32@ .
  then cr ;

: chunks ( addr end -- )
  begin  2dup u<  while
    over 12 + over u>  abort" 途中で切れています"
    over be32@ 12 + >r                     \ このチャンク全体の長さ
    2dup swap - r@ u<  abort" 途中で切れています"
    over .chunk   swap r> + swap
  repeat  2drop ;

: main ( -- )
  next-arg slurp-file                      \ ファイルの中身を addr と長さで受け取る
  2dup 8 min  s\" \x89PNG\r\n\x1a\n" compare abort" PNG ではありません"
  over + swap 8 +  swap chunks ;           \ 先頭の 8 バイトは PNG の目印
main bye
```

`logo.png` と、途中の 1 ビットを書き換えた `broken.png` を調べた結果です。

```sh
gforth pnginfo.fs logo.png
# IHDR      13  ok 128 x 128
# IDAT    9295  ok
# IEND       0  ok
gforth pnginfo.fs broken.png
# IHDR      13  ok 128 x 128
# IDAT    9295  CRC 不一致
# IEND       0  ok
```

`create crcs fill-crcs` は、名前を作った直後に、その後ろへ 256 個の計算結果を並べます。読み込みの途中でも、定義したばかりのワードをすぐ実行できるからです。別のプログラムで表を作って貼り付ける必要も、起動のたびに計算する必要もありません。

途中で切れたファイルには `途中で切れています`、先頭の 8 バイトが違うか足りないファイルには `PNG ではありません` と表示し、Gforth は対話モードに残るので `bye` で抜けます。

アドレスの範囲は誰も調べてくれません。`chunks` の 2 つの `abort"` がないと、長さの欄が壊れたファイルで、読み込んだ範囲の外まで読みに行きます。

## ライブラリと組み合わせる

### SQLite の C 関数をワードにする

> C の関数を名前と型の 1 行で宣言し、自分のワードと同じように呼ぶ。

Gforth に付いている C インターフェースを使います。最初の実行で C のコードをコンパイルするので、`gcc` と、使うライブラリの開発用パッケージが要ります。

```sh
sudo apt install gcc libtool-bin libsqlite3-dev
```

```text
\ logs.fs
c-library sqlite
  \c #include <sqlite3.h>
  s" sqlite3" add-lib
  c-function db-open    sqlite3_open         a a -- n
  c-function db-prepare sqlite3_prepare_v2   a a n a a -- n
  c-function db-bind    sqlite3_bind_int64   a n n -- n
  c-function db-step    sqlite3_step         a -- n
  c-function db-int     sqlite3_column_int64 a n -- n
  c-function db-text    sqlite3_column_text  a n -- a
  c-function db-error   sqlite3_errmsg       a -- a
  c-function db-done    sqlite3_finalize     a -- n
end-c-library

variable db   variable stmt
: .z ( addr -- )  cstring>sstring type ;        \ 0 で終わる C の文字列を表示
: check ( err -- )  if  db @ db-error .z cr abort  then ;

: slow ( ms -- )                                \ ms より遅かった回数を URL ごとに
  db @  s\" SELECT path, count(*) FROM req WHERE ms > ? GROUP BY path\0" drop
  -1 stmt 0 db-prepare check
  stmt @ 1 rot db-bind check
  begin  stmt @ db-step 100 =  while            \ 100 は「次の行がある」
    stmt @ 1 db-int 5 .r  2 spaces  stmt @ 0 db-text .z cr
  repeat
  stmt @ db-done drop ;                         \ 使い終えた文を解放する

s\" log.db\0" drop  db db-open check
200 slow
```

```sh
sqlite3 log.db "CREATE TABLE req(path TEXT, ms INTEGER);
  INSERT INTO req VALUES ('/search',850),('/search',620),('/login',30),('/items',240);"
gforth logs.fs -e bye
#     1  /items
#     2  /search
```

`a` はアドレス、`n` は整数で、`--` の右が戻り値です。Forth の文字列はアドレスと長さの 2 つ組なので、C に渡すときは `s\"` で末尾に `\0` を書き、長さを `drop` します。素の Forth にはデータベースも HTTP もありませんが、[C](/entries/c/) から呼べるものはこの方法で使えます。[SQLite](/entries/sqlite/) への問い合わせは、対話モードで `500 slow` と打てば条件を変えてすぐ試せます。

型の宣言は、C のヘッダーと照らし合わせて自分で書きます。引数の数を間違えると `too many arguments to function` のように C のコンパイラが止めますが、スタックに積む順番の間違いは誰も止めません。Gforth 0.7.3 は作った C のコードを名前で覚えるので、`c-library` の中を直して `undefined symbol` が出たら、`~/.gforth/libcc-named` を消してやり直します。`?` に値を入れる `db-bind` を使わずに文字列をつないで SQL を作ると、値の中身が SQL として実行されるおそれがあります。

### 点滅を止めずに Pico を書き換える

> LED を動かす処理を裏で走らせたまま、速さも動作も端末から変える。

[zeptoforth](https://github.com/tabemann/zeptoforth) は、Raspberry Pi Pico などの上で動く Forth です。`BOOTSEL` を押しながら Pico を PC につなぎ、配布ファイルの中の `zeptoforth_full_usb` で始まる `.uf2` を `rp2040` 用から選んでコピーします。あとはシリアル端末でつなぐと、マイコンの中の処理系が入力を待っています。

```text
pin import   task import   adc import      \ 使うモジュールの名前を見えるようにする

25 constant led-pin                        \ Pico の基板の LED（Pico W は別の配線）
variable period   500 period !

: blinker ( -- )
  led-pin output-pin
  begin  led-pin toggle-pin  period @ ms  again ;

0 ' blinker 320 128 512 spawn run          \ 引数 0 個のタスクとして走らせる
```

`spawn` の前の 3 つの数は、タスクに割り当てる辞書、データスタック、リターンスタックのバイト数です。タスクが動いていても入力待ちには戻るので、続けて次のように打てます。

```text
100 period !                               \ 点滅がその場で速くなる
temp-adc-chan default-adc adc@ .           \ 内蔵の温度センサーの生の値を見る
1 led-pin lshift $D000001C !               \ LED を直接反転（toggle-pin の中身）
```

C で書く場合は、直すたびに PC でコンパイルし、書き込んで、再起動します。Forth はコンパイラごとマイコンの中にあるので、部品を 1 つつないではその場で値を読み、動いたワードを積み上げていけます。`$D000001C` は、書いたビットの出力を反転させるレジスターのアドレスです。

定義は普段 RAM に入り、電源を切ると消えます。残したいときは `compile-to-flash` に続けて定義し、`initializer` で起動時に動かすワードを決めます。1 セルは 32 ビットです。64 ビットの Gforth で試した計算は、桁あふれの位置が変わります。
