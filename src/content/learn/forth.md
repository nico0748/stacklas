---
intro: Forth の基本を、スタックの考え方から上から順に読めるようにまとめています。コードは処理系 Gforth を前提にしており、対話モードに 1 行ずつ打ち込むか、.fs ファイルに保存して gforth コマンドで実行できます。`\ 出力:` の右側は、その行を実行したときに表示される内容です。
requires: Gforth 0.7.3 以降（ANS Forth / Forth-2012 の標準ワードを中心にしているので、ほかの処理系でもほぼそのまま動く。Gforth の最新は 1.0 系）
resources:
  - { label: Gforth マニュアル, url: https://gforth.org/manual/ }
  - { label: Forth 2012 標準（forth-standard.org）, url: https://forth-standard.org/ }
  - { label: Starting FORTH（オンライン版）, url: https://www.forth.com/starting-forth/ }
  - { label: Thinking Forth, url: https://thinking-forth.sourceforge.net/ }
---

### はじめの一歩

`hello.fs` を作って実行します。Forth のプログラムは、空白で区切った**ワード**（単語）の並びです。`:` から `;` までで新しいワードを定義し、名前を書くとそのワードが実行されます。

```forth
: hello ( -- )  ." Hello, World!" cr ;
hello                  \ 出力: Hello, World!
2 3 + .                \ 出力: 5
```

```sh
gforth hello.fs -e bye   # ファイルを実行して終了
gforth                   # 対話モード（bye で終了）
gforth-fast hello.fs     # 速度重視の版で実行
```

`\` から行末と、`( ... )` の中はコメントです。`( -- )` は**スタックコメント**と呼ばれ、ワードがスタックから何を取り、何を残すかを書く慣習です。対話モードでは 1 行入力するたびに実行され、問題がなければ `ok` と表示されます。

### スタックと逆ポーランド記法

Forth の計算はすべて**データスタック**で行います。数を書くとスタックに積まれ、`+` などのワードはスタックの上から値を取り出して、結果を積み直します。そのため演算子を後ろに書く**逆ポーランド記法**になります。

```forth
2 3 + .               \ 出力: 5（2 と 3 を積み、+ で足し、. で表示）
2 3 4 * + .           \ 出力: 14（2 + 3 * 4）
10 3 - .              \ 出力: 7
20 4 / .              \ 出力: 5
17 5 mod .            \ 出力: 2
17 5 /mod . .         \ 出力: 3 2（商が上、余りがその下に残る）
1 2 3 .s              \ 出力: <3> 1 2 3（スタックの中身を表示）
. . .                 \ 出力: 3 2 1（上から順に取り出す）
```

`.` はスタックの一番上を取り出して表示します。`.s` は中身を変えずに表示するので、デバッグに欠かせません。数の基本は 1 セル（64 ビット環境なら 64 ビット）の符号付き整数です。

### スタック操作

値の並べ替えには専用のワードを使います。スタックコメントの `--` の左が実行前、右が実行後の状態（右端が一番上）です。

```forth
5 dup .s              \ 出力: <2> 5 5（( n -- n n ) 複製）
drop drop
1 2 swap .s           \ 出力: <2> 2 1（( a b -- b a ) 入れ替え）
drop drop
1 2 over .s           \ 出力: <3> 1 2 1（( a b -- a b a ) 2 番目を複製）
drop drop drop
1 2 3 rot .s          \ 出力: <3> 2 3 1（( a b c -- b c a ) 3 番目を一番上へ）
drop drop drop
1 2 nip .s            \ 出力: <1> 2（( a b -- b ) 2 番目を捨てる）
drop
1 2 tuck .s           \ 出力: <3> 2 1 2（( a b -- b a b )）
drop drop drop
1 2 2dup .s           \ 出力: <4> 1 2 1 2（2 つ組で複製）
```

Forth のプログラミングは「スタックに何がどの順で載っているか」を常に意識することから始まります。スタック操作が 3 つ以上続くようなら、ワードを分けて短くするのが Forth らしい書き方です。

### ワードの定義

`: 名前 ... ;` で新しいワードを定義します。定義したワードは組み込みのワードとまったく同じように使え、小さなワードを積み上げてプログラムを作ります。

```forth
: square ( n -- n*n )  dup * ;
: cube ( n -- n^3 )  dup square * ;
: sum-of-squares ( a b -- a^2+b^2 )  square swap square + ;

7 square .            \ 出力: 49
3 cube .              \ 出力: 27
3 4 sum-of-squares .  \ 出力: 25

: square  ( n -- n*n ) dup * ." 新しい版 " ;   \ 同じ名前で再定義できる
5 square .            \ 出力: 新しい版 25
3 cube .              \ 出力: 27（cube は定義した時点の古い square を使い続ける）
```

ワード名には記号も使えます（`2*`、`?dup`、`>r` などは組み込みのワード名です）。大文字と小文字は区別されません。`count` や `sign` のように標準ワードと同じ名前を付けると上書きされる（Gforth は `redefined` と警告する）ので、名前の衝突に注意します。

### 比較と真偽値

比較ワードは、真なら `-1`（すべてのビットが 1）、偽なら `0` を積みます。条件分岐では 0 以外が真として扱われます。

```forth
3 5 < .               \ 出力: -1
3 5 > .               \ 出力: 0
4 4 = .               \ 出力: -1
0 0= .                \ 出力: -1（0 かどうか）
-7 0< .               \ 出力: -1（負かどうか）
3 7 max .             \ 出力: 7
3 7 min .             \ 出力: 3
-5 abs .              \ 出力: 5
5 negate .            \ 出力: -5
true false or .       \ 出力: -1
6 3 and .             \ 出力: 2（ビットごとの AND）
1 4 lshift .          \ 出力: 16
```

### 条件分岐

`if ... else ... then` はスタックの一番上を取り出し、0 以外なら `if` の後ろ、0 なら `else` の後ろを実行します。**`then` が条件分岐の終わり**を表すことに注意します。制御構造はワードの定義の中でだけ使えます。

```forth
: describe ( n -- )
  dup 0< if   drop ." 負"
  else 0= if  ." ゼロ"
  else        ." 正"
  then then ;

-3 describe cr        \ 出力: 負
0 describe cr         \ 出力: ゼロ
8 describe cr         \ 出力: 正

: grade ( score -- )
  dup 80 >= if drop ." A" exit then   \ exit でワードから抜ける
  60 >= if ." B" else ." C" then ;

72 grade cr           \ 出力: B

: day-name ( n -- )
  case
    0 of ." 日曜" endof
    6 of ." 土曜" endof
    ." 平日"           \ どれにも合わないとき
  endcase ;

6 day-name cr         \ 出力: 土曜
3 day-name cr         \ 出力: 平日
```

`case ... of ... endof ... endcase` は値による多分岐です。どれにも当てはまらない場合、比べた値は `endcase` が自動で捨てます。

### 繰り返し

決まった回数の繰り返しは `do ... loop` です。`終了値 開始値 do` の順に積み、ループの中では `i` で現在のカウンターを取り出せます。

```forth
: count-up ( -- )  5 0 do i . loop ;
count-up cr           \ 出力: 0 1 2 3 4

: evens ( -- )  10 0 do i . 2 +loop ;     \ +loop で増分を指定
evens cr              \ 出力: 0 2 4 6 8

: stars ( n -- )  0 ?do ." *" loop ;     \ ?do は回数 0 なら 1 回も回らない
5 stars cr            \ 出力: *****
0 stars cr            \ 出力: （何も表示しない）

: times-table ( -- )
  4 1 do
    4 1 do i j * 4 .r loop cr             \ j は外側のループのカウンター
  loop ;
times-table
\ 出力:
\    1   2   3
\    2   4   6
\    3   6   9

: countdown ( n -- )
  begin dup . 1- dup 0= until drop ;      \ until は真になったら抜ける
3 countdown cr        \ 出力: 3 2 1

: halve ( n -- )
  begin dup 1 > while 2 / dup . repeat drop ;   \ while が偽になったら抜ける
100 halve cr          \ 出力: 50 25 12 6 3 1
```

`n .r` は数を幅 `n` の右寄せで表示します。ループを途中で抜けるときは `leave` を使います。

### 変数・定数・値

`variable` はメモリ上に 1 セルの領域を作り、名前を実行するとその**アドレス**を積みます。値は `!`（ストア）で書き込み、`@`（フェッチ）で読み出します。

```forth
variable total
0 total !             \ total に 0 を書き込む
5 total +!            \ total に 5 を足す
total @ .             \ 出力: 5
total ?               \ 出力: 5（@ . の省略形）

100 constant max-size \ 定数: 名前を書くと値そのものが積まれる
max-size 2 * .        \ 出力: 200

10 value speed        \ value: 読むときは名前だけ、書くときは to
speed .               \ 出力: 10
25 to speed
speed .               \ 出力: 25

: area ( w h -- )
  { w h }                             \ Gforth のローカル変数
  ." 面積: " w h * . ;
3 4 area cr           \ 出力: 面積: 12
```

`{ w h }` は Gforth のローカル変数で、スタックから値を取り出して名前を付けます（Forth-2012 標準では `{: w h :}` と書きます）。スタック操作が複雑になりすぎるときに使うと読みやすくなります。

### 文字列と出力

`." ..."` は定義の中で文字列を表示します。`s" ..."` は文字列の**アドレスと長さ**の 2 つをスタックに積み、`type` で表示します。

```forth
: greet ( -- )  ." こんにちは" cr ;
greet                          \ 出力: こんにちは

s" Forth" type cr              \ 出力: Forth
s" Forth" .s                   \ 出力: <2> （アドレス） 5
2drop
s" Forth" nip .                \ 出力: 5（長さだけを取り出す）
char A emit cr                 \ 出力: A（char は次の文字のコードを積む）
65 emit 66 emit cr             \ 出力: AB
.( 定義の外ではこちらを使う) cr   \ 出力: 定義の外ではこちらを使う

s" abc" s" abd" compare .      \ 出力: -1（辞書順で前なら -1、同じなら 0）
s" hello" drop 1+ c@ emit cr   \ 出力: e（2 文字目を取り出す）

: show-price ( n -- )  0 <# # # [char] , hold #s #> type ." 円" ;
1234567 show-price cr          \ 出力: 12345,67円（<# #> は数の書式を組み立てる）
```

`<# ... #>` は**数値の書式化**です。数を下の桁から 1 桁ずつ文字にする仕組みで、`#` が 1 桁、`#s` が残りすべて、`hold` が任意の文字を差し込みます（ここでは例として下 2 桁の前にカンマを入れています）。

### メモリと配列

`create` でワードを作り、`allot` や `,` でそのあとにメモリ領域を確保すると、配列やテーブルになります。`cells` はセル数をバイト数に変換します。

```forth
create scores 5 cells allot           \ 5 セル分の配列
: score ( i -- addr )  cells scores + ;

90 0 score !
75 1 score !
0 score @ 1 score @ + .               \ 出力: 165

create primes 2 , 3 , 5 , 7 , 11 ,   \ , で値を並べて初期化
: prime ( i -- n )  cells primes + @ ;
4 prime .                             \ 出力: 11

: sum-primes ( -- n )  0  5 0 do i prime + loop ;
sum-primes .                          \ 出力: 28

create buf 16 allot                   \ 16 バイトの領域
char X buf c!                         \ c! / c@ は 1 バイト単位
buf c@ emit cr                        \ 出力: X
```

Forth は型を持たず、メモリは単なるバイトの並びです。範囲外へのアクセスもチェックされないので、アドレス計算には注意が必要です。

### 定義ワード（create does>）

`create ... does>` を使うと、**ワードを作るワード**を定義できます。`create` の部分が作られるワードのデータを用意し、`does>` の後ろがそのワードを実行したときの動作になります。これが Forth ならではの強力な抽象化の仕組みです。

```forth
: counter ( start "name" -- )
  create ,                    \ 作るワードの領域に初期値を置く
  does> ( -- n )
    dup @ 1+ dup rot ! ;      \ 呼ばれるたびに 1 増やして返す

0 counter tickets
tickets . tickets . tickets . \ 出力: 1 2 3

: array ( n "name" -- )
  create cells allot
  does> ( i -- addr ) swap cells + ;

10 array temps
25 3 temps !
3 temps @ .                   \ 出力: 25
```

`array` で作った `temps` は、番号を渡すとその要素のアドレスを返すワードになります。`constant` や `variable` も、この仕組みで定義できる「定義ワード」の一種です。

### リターンスタックと再帰

Forth にはデータスタックのほかに、ワードの戻り先を記録する**リターンスタック**があります。`>r` と `r>` で一時的に値を退避できますが、同じワードの中で必ず元に戻します。

```forth
: 3rd-to-top ( a b c -- b c a )  >r swap r> swap ;
1 2 3 3rd-to-top .s           \ 出力: <3> 2 3 1
drop drop drop

: fact ( n -- n! )
  dup 1 > if dup 1- recurse * then ;   \ recurse で自分自身を呼ぶ
10 fact .                     \ 出力: 3628800

: fib ( n -- fib )
  dup 2 < if exit then
  dup 1- recurse swap 2 - recurse + ;
20 fib .                      \ 出力: 6765
```

定義の途中では自分の名前がまだ見えないため、再帰には `recurse` を使います。

### 例外処理

`throw` で例外を投げ、`catch` で受け止めます。`catch` は実行トークン（`'` や `[']` で得るワードの「実行するための値」）を受け取って実行し、正常に終われば 0、例外なら投げられたコードを積みます。

```forth
: safe-div ( a b -- q )
  dup 0= if -10 throw then /  ;   \ -10 は標準の「0 除算」コード

: try-div ( a b -- )
  ['] safe-div catch
  ?dup if
    ." エラー: " . 2drop          \ catch 後のスタックは呼ぶ前と同じ深さに戻る
  else
    ." 答え: " .
  then cr ;

10 2 try-div                      \ 出力: 答え: 5
10 0 try-div                      \ 出力: エラー: -10

: check-age ( n -- n )
  dup 150 > abort" 年齢が大きすぎます" ;
```

`abort" ..."` は条件が真ならメッセージを表示して処理全体を中断します。正の数のコードは自由に使え、負の数は標準で意味が決まっています（`-1` は abort など）。

### 浮動小数点数とファイル

浮動小数点数は別の**浮動小数点スタック**に積まれ、`f+` や `f.` のように `f` で始まるワードで扱います。リテラルは `1.5e` のように `e` を付けて書きます。

```forth
1.5e 2e f* f.                     \ 出力: 3.
2e fsqrt f.                       \ 出力: 1.4142135623731
10e 4e f/ f.                      \ 出力: 2.5
3 s>f 2e f/ f>s .                 \ 出力: 1（整数と相互に変換）
```

ほかのファイルのワードは `include` で読み込みます。`require` は同じファイルを 2 度読み込みません。対話モードでは `words` で定義済みのワード一覧、`see 名前` で定義の中身を確かめられます。

```forth
require mylib.fs                  \ ライブラリを読み込む（1 回だけ）
include app.fs                    \ ファイルを読み込んで実行
see square                        \ square の定義を表示
```

### 練習問題

1 から `n` までの数について、3 の倍数なら `Fizz`、5 の倍数なら `Buzz`、両方の倍数なら `FizzBuzz`、それ以外はその数を表示するワード `fizzbuzz ( n -- )` を書いてみましょう。

<details>
<summary>解答例</summary>

```forth
: fizz? ( n -- f )  3 mod 0= ;
: buzz? ( n -- f )  5 mod 0= ;

: fb ( n -- )
  dup fizz? over buzz? and if drop ." FizzBuzz" exit then
  dup fizz? if drop ." Fizz" exit then
  dup buzz? if drop ." Buzz" exit then
  . ;

: fizzbuzz ( n -- )
  1+ 1 ?do i fb space loop cr ;

15 fizzbuzz
\ 出力: 1  2  Fizz 4  Buzz Fizz 7  8  Fizz Buzz 11  Fizz 13  14  FizzBuzz
```

判定を `fizz?` `buzz?` という小さなワードに分け、`fb` では当てはまったら `exit` で抜けることで、入れ子の `if` を避けています。数を表示する `.` は後ろに空白を 1 つ付けるので、`space` と合わせて数のあとは空白 2 つになります。小さなワードに分けて名前を付けるのが Forth の基本の設計方法です。

</details>
