---
intro: Tcl の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードはそのまま .tcl ファイルに貼って tclsh で実行できます。
requires: Tcl 9.0 以降（lseq コマンドと 9.0 で整理された文字列・エンコーディングの扱いを前提にしているため。lfilter の例だけは 9.1 以降）
resources:
  - { label: Tcl/Tk ドキュメント（公式）, url: https://www.tcl-lang.org/doc/ }
  - { label: Tcl 9.1 マニュアル, url: https://www.tcl-lang.org/man/tcl9.1/ }
  - { label: Tcl Tutorial（Tcler's Wiki）, url: https://wiki.tcl-lang.org/page/Tcl+Tutorial+Index }
  - { label: TkDocs（Tk の入門）, url: https://tkdocs.com/ }
---

### はじめの一歩

`hello.tcl` を作って実行します。`puts` は文字列を表示して改行します。

```tcl
puts "Hello, World!"
set name "Tcl"
puts "こんにちは、$name さん"
puts [string length $name]   ;# 3
```

```sh
tclsh hello.tcl                       # ファイルを実行
echo 'puts [expr {1 + 2}]' | tclsh    # 標準入力から実行
tclsh                                 # 対話モード
```

Tcl のプログラムは「コマンド名 引数 引数 …」という形のコマンドを並べたものです。改行か `;` がコマンドの区切りで、`#` はコマンドの先頭でだけコメントになります（行の途中なら `;#` と書きます）。

### コマンドと置換のルール

Tcl の文法はとても小さく、次の 3 種類の**置換**を覚えればほぼすべてです。

- `$name` … 変数の値に置き換える
- `[command ...]` … コマンドを実行した結果に置き換える
- `"..."` は置換したうえで 1 つの単語にまとめ、`{...}` は置換せずにそのまま 1 つの単語にする

```tcl
set x 10
puts "x は $x"              ;# x は 10（置換される）
puts {x は $x}              ;# x は $x（置換されない）
puts "2 倍は [expr {$x * 2}]"  ;# 2 倍は 20（コマンド置換）
puts "改行は \\n、タブは \\t"   ;# 改行は \n、タブは \t（バックスラッシュでエスケープ）

set cmd puts
$cmd "コマンド名も置換できる"   ;# コマンド名も置換できる

set a "hello world"
puts [llength $a]           ;# 2（空白区切りのリストとしても読める）
```

`if` や `while`、`proc` も特別な構文ではなく、`{...}` で囲んだコードを引数として受け取る普通のコマンドです。そのため `if {...} {` のように、`}` と `{` の間には空白が必要で、`{` を次の行に送ることはできません。

### 変数と数値

代入は `set`、計算は `expr` コマンドで行います。Tcl の値はすべて文字列として扱えて、必要なときに数値として解釈されます。

```tcl
set count 3
set price 1.5
incr count              ;# 1 増やす
incr count 10           ;# 10 増やす
puts $count             ;# 14

puts [expr {7 / 2}]          ;# 3（整数どうしは整数除算）
puts [expr {7 / 2.0}]        ;# 3.5
puts [expr {7 % 2}]          ;# 1
puts [expr {2 ** 100}]       ;# 1267650600228229401496703205376（多倍長整数）
puts [expr {$price * 2}]     ;# 3.0
puts [expr {max(3, 9, 2)}]   ;# 9
puts [expr {"10" + 5}]       ;# 15

append msg "Hello" ", " "Tcl"   ;# 文字列を追記（変数がなければ作る）
puts $msg                       ;# Hello, Tcl
puts [info exists nothing]      ;# 0（変数が存在するか）
unset msg                       ;# 変数を削除
```

`expr` の式は必ず `{}` で囲みます。囲まないと先に変数置換が起きて遅くなり、値によっては意図しないコードが実行される危険もあります。

### 文字列

文字列の操作は `string` コマンドのサブコマンドで行います。

```tcl
set lang "tcl"
puts [string toupper $lang]            ;# TCL
puts [string length "日本語"]          ;# 3（文字数）
puts [string range "stacklas" 0 4]     ;# stack（0 から 4 文字目まで）
puts [string index $lang end]          ;# l（end は最後の位置）
puts [string first "c" $lang]          ;# 1
puts [string repeat "-" 10]            ;# ----------
puts [string trim "  spaces  "]|       ;# spaces|
puts [string map {a 4 e 3} "release"]  ;# r3l34s3（対応表で置き換え）
puts [string match "st*" "stacklas"]   ;# 1（ワイルドカードで判定）
puts [string equal -nocase "Tcl" "TCL"] ;# 1
puts [format "%.2f|%5d|%s" 3.14159 42 ok]  ;# 3.14|   42|ok
puts [join [split "a,b,c" ","] "-"]    ;# a-b-c
```

### リスト

リストは空白区切りの文字列として表される、Tcl の基本データ構造です。空白を含む要素は `{}` で囲まれます。

```tcl
set nums [list 3 1 2]
lappend nums 5                         ;# 末尾に追加
puts $nums                             ;# 3 1 2 5
puts [llength $nums]                   ;# 4
puts [lindex $nums 0]                  ;# 3
puts [lindex $nums end]                ;# 5
puts [lrange $nums 1 2]                ;# 1 2
puts [lsort -integer $nums]            ;# 1 2 3 5
puts [lsort -decreasing $nums]         ;# 5 3 2 1
puts [lsearch $nums 2]                 ;# 2（見つかった位置）
puts [lreverse $nums]                  ;# 5 2 1 3
puts [lseq 1 10 3]                     ;# 1 4 7 10（Tcl 9.0 以降）

set fruits [list apple "banana split" cherry]
puts $fruits                           ;# apple {banana split} cherry
puts [lindex $fruits 1]                ;# banana split

lassign {1 2 3} a b c                  ;# 分割代入
puts "$a $b $c"                        ;# 1 2 3

puts [lmap n {1 2 3 4} {expr {$n * $n}}]       ;# 1 4 9 16（各要素を変換）
puts [lmap n {1 2 3 4} {if {$n % 2} continue; set n}]  ;# 2 4（continue で捨てる）
puts [join [lsort -unique {b a b c}] ","]      ;# a,b,c
```

Tcl 9.1 では、条件に合う要素だけを残す `lfilter` コマンドが加わりました。

```tcl
# Tcl 9.1 以降
puts [lfilter n {1 2 3 4 5 6} {expr {$n % 2 == 0}}]   ;# 2 4 6（本体はスクリプト）
```

### 辞書

キーと値の組は `dict` で扱います。辞書もリストと同じく文字列として表せます。

```tcl
set user [dict create name Ann age 20]
dict set user email ann@example.com      ;# 追加（変数名を渡す）
puts [dict get $user name]               ;# Ann
puts [dict exists $user phone]           ;# 0
puts [dict getdef $user phone "未登録"]  ;# 未登録（Tcl 9.0 以降）
dict unset user email
puts $user                               ;# name Ann age 20

dict for {key value} $user {
    puts "$key=$value"                   ;# name=Ann / age=20
}

set count {}
foreach w {a b a c a} {
    dict incr count $w                   ;# 出現回数を数える
}
puts $count                              ;# a 3 b 1 c 1

set config {db {host localhost port 5432}}
puts [dict get $config db port]          ;# 5432（入れ子のキーをたどる）
```

古いコードでは連想配列 `array`（`set ports(http) 80` のように書く）もよく使われます。値として受け渡しできる `dict` の方が新しいコードには向いています。

### 条件分岐とループ

```tcl
set score 72

if {$score >= 80} {
    puts "A"
} elseif {$score >= 60} {
    puts "B"                  ;# B
} else {
    puts "C"
}

set label [expr {$score >= 60 ? "合格" : "不合格"}]
puts $label                   ;# 合格

if {"abc" eq "abc"} { puts "文字列が等しい" }    ;# 文字列の比較は eq / ne
if {"b" in {a b c}} { puts "リストに含まれる" }  ;# in / ni でリストの包含

switch -glob -- "stacklas" {
    "stack*" { puts "stack で始まる" }
    default  { puts "その他" }
}

switch -regexp -- "error: disk full" {
    {^warn}  { puts "警告" }
    {^error} { puts "エラー" }
}
# stack で始まる / エラー と表示される
```

`switch` の `--` は「ここからは値」という区切りで、値が `-` で始まってもオプションと間違えられないようにします。`switch` の `{ }` の中は「パターン 本体」の並びなので、ここにコメントを書くとパターンとして扱われてエラーになります。

ループには `for`・`foreach`・`while` があります。`foreach` は一度に複数の変数へ取り出したり、複数のリストを並行して回したりできます。

```tcl
for {set i 0} {$i < 3} {incr i} {
    puts -nonewline "$i "        ;# 0 1 2
}
puts ""

foreach fruit {apple banana} {
    puts $fruit
}

foreach {key value} {a 1 b 2} {  ;# 2 つずつ取り出す
    puts "$key=$value"           ;# a=1 / b=2
}

foreach x {1 2 3} y {a b c} {    ;# 複数のリストを並行して回す
    puts -nonewline "$x$y "      ;# 1a 2b 3c
}
puts ""

set n 0
while {$n < 3} {
    incr n
}
puts $n                          ;# 3

foreach x [lseq 1 6] {
    if {$x % 2} continue         ;# 次の繰り返しへ
    if {$x > 4} break            ;# ループを抜ける
    puts -nonewline "$x "        ;# 2 4
}
puts ""
```

### プロシージャ

関数は `proc 名前 {引数リスト} {本体}` で定義します。最後に実行したコマンドの結果、または `return` の値が戻り値です。

```tcl
proc greet {name {greeting "こんにちは"}} {   ;# 既定値付きの引数
    return "$greeting、$name"
}
puts [greet "John"]              ;# こんにちは、John
puts [greet "Ann" "やあ"]        ;# やあ、Ann

proc total {args} {              ;# args は可変長引数（リストで受け取る）
    set sum 0
    foreach n $args { incr sum $n }
    set sum                      ;# 最後の結果が戻り値
}
puts [total 1 2 3]               ;# 6

proc double_var {varName} {
    upvar 1 $varName v           ;# 呼び出し元の変数を参照する
    set v [expr {$v * 2}]
}
set x 21
double_var x
puts $x                          ;# 42

set counter 0
proc next_id {} {
    global counter               ;# グローバル変数を使う
    incr counter
}
next_id
puts [next_id]                   ;# 2

set square {{x} {expr {$x * $x}}}   ;# 無名関数（ラムダ）
puts [apply $square 7]           ;# 49
puts [lmap n {1 2 3} {apply $square $n}]   ;# 1 4 9
```

`upvar` は呼び出し元の変数に別名を付けるコマンドで、Tcl で「参照渡し」をするときの定番です。

### エラー処理

`error` や `throw` でエラーを起こし、`try` / `catch` で受け止めます。

```tcl
proc parse_port {text} {
    if {![string is integer -strict $text]} {
        throw {PORT NOTNUM} "数値ではありません: $text"   ;# エラーコード付き
    }
    if {$text < 1 || $text > 65535} {
        error "範囲外のポート番号: $text"
    }
    return $text
}

foreach input {8080 http 70000} {
    try {
        puts [parse_port $input]             ;# 8080
    } trap {PORT NOTNUM} {msg} {
        puts "数値エラー: $msg"              ;# 数値エラー: 数値ではありません: http
    } on error {msg} {
        puts "エラー: $msg"                  ;# エラー: 範囲外のポート番号: 70000
    } finally {
        puts "-- $input を処理しました"
    }
}

if {[catch {expr {1 / 0}} msg]} {            ;# catch は失敗すると 1 を返す
    puts "catch: $msg"                       ;# catch: divide by zero
}
```

`trap` はエラーコード（リストの先頭部分）で分岐し、`on error` はすべてのエラーを受け取ります。古いコードでは `catch` がよく使われます。

### 名前空間とパッケージ

`namespace eval` で名前空間を作ると、名前の衝突を避けられます。`::` で区切って参照します。

```tcl
namespace eval ::geometry {
    namespace export area             ;# 外に公開する名前
    variable pi 3.14159               ;# 名前空間の変数

    proc area {r} {
        variable pi                   ;# 名前空間の変数を使う
        return [expr {$pi * $r * $r}]
    }
    namespace ensemble create         ;# geometry area ... の形で呼べるようにする
}

puts [::geometry::area 1]             ;# 3.14159
puts [geometry area 2]                ;# 12.56636
```

再利用するコードは `package provide` を書いたファイルにまとめ、`pkgIndex.tcl` で場所を登録して `package require` で読み込みます。

```tcl
# mylib/mylib.tcl
package provide mylib 1.0
namespace eval ::mylib {
    proc hello {name} { return "Hello, $name" }
}
```

```tcl
# mylib/pkgIndex.tcl
package ifneeded mylib 1.0 [list source [file join $dir mylib.tcl]]
```

```tcl
# main.tcl
lappend auto_path [file dirname [info script]]   ;# パッケージを探す場所を追加
package require mylib
puts [mylib::hello Tcl]                          ;# Hello, Tcl
```

### 正規表現

`regexp` で検索とキャプチャ、`regsub` で置換を行います。パターンは `{}` で囲むとバックスラッシュをそのまま書けます。

```tcl
if {[regexp {^(\d{4})-(\d{2})-(\d{2})$} "2026-04-01" -> y m d]} {
    puts "年=$y 月=$m 日=$d"                 ;# 年=2026 月=04 日=01
}

puts [regexp -all -inline {\d+} "v1.2.30"]  ;# 1 2 30（すべての一致をリストで）
puts [regsub -all {o} "hello world" "0"]    ;# hell0 w0rld
puts [regsub {(\w+)@(\w+)} "ann@example" {\2 の \1}]  ;# example の ann
puts [regexp -nocase {^tcl} "TCL/Tk"]       ;# 1
```

`regexp` の `->` は「一致全体」を入れる変数名で、使わないことを表す慣習的な名前です。

### ファイルと外部コマンド

`open` でチャネルを開き、`gets`・`puts`・`read` で読み書きします。

```tcl
set path [file join [file tempdir] stacklas.txt]

set f [open $path w]
puts $f "1行目"
puts $f "ERROR 2行目"
close $f

set f [open $path r]
while {[gets $f line] >= 0} {           ;# 1 行ずつ読む（終わりで -1）
    puts "> $line"
}
close $f

set f [open $path]
set lines [split [string trimright [read $f] "\n"] "\n"]   ;# 全体を読んで行のリストに
close $f
puts [llength $lines]                   ;# 2

puts [file exists $path]                ;# 1
puts [file tail $path]                  ;# stacklas.txt
puts [file extension $path]             ;# .txt
file delete $path

puts [exec echo "外部コマンドの出力"]    ;# 外部コマンドの出力
puts [string trim [exec sh -c "echo a b | wc -w"]]   ;# 2
```

`file tempdir` は Tcl 9.0 で入ったコマンドです。チャネルの文字コードは既定で UTF-8 になり、`fconfigure $f -encoding` で変更できます。

### イベントループと after

Tcl はイベント駆動の仕組みを標準で持っています。`after` で処理を予約し、`vwait` で変数が書き換わるまでイベントを処理し続けます。

```tcl
set start [clock milliseconds]

after 200 { puts "200ms 後"; set ::done 1 }
after 100 { puts "100ms 後" }
puts "予約しました"

vwait ::done                       ;# ::done が書き換わるまでイベントを処理
puts "経過: [expr {[clock milliseconds] - $start >= 200}]"   ;# 経過: 1
# 予約しました / 100ms 後 / 200ms 後 の順に表示される
```

ソケット（`socket`）やファイルの読み込み可能イベント（`chan event`）も同じイベントループで扱えるので、スレッドを使わずに複数の接続をさばくサーバーが書けます。

### TclOO でオブジェクト指向

Tcl 8.6 以降には、TclOO というオブジェクト指向の仕組みが組み込まれています。

```tcl
oo::class create Counter {
    variable value

    constructor {{start 0}} {
        set value $start
    }
    method increment {{step 1}} {
        incr value $step
        return [self]                 ;# 自分を返すとメソッドをつなげられる
    }
    method value {} { return $value }
}

set c [Counter new 1]
[[$c increment] increment 5] value
puts [$c value]                       ;# 7

oo::class create Animal {
    variable name
    constructor {n} { set name $n }
    method speak {} { return "$name は鳴いた" }
}
oo::class create Dog {
    superclass Animal                 ;# 継承
    method speak {} { return "[next] ワン"}   ;# next で親のメソッドを呼ぶ
}
puts [[Dog new "ポチ"] speak]         ;# ポチ は鳴いた ワン
$c destroy                            ;# オブジェクトを破棄
```

### Tk で GUI を作る

Tcl と一緒に使われる Tk は、数行でウィンドウを作れる GUI ツールキットです。Python の tkinter も中身は Tcl/Tk です。`wish` コマンドで実行します。

```tcl
package require Tk

wm title . "カウンター"
set count 0
ttk::label .label -textvariable count -font {Helvetica 24}
ttk::button .button -text "+1" -command { incr count }
ttk::button .quit -text "終了" -command exit
pack .label .button .quit -padx 20 -pady 5
```

```sh
wish counter.tcl
```

`-textvariable` に変数名を渡すと、変数が変わるたびにラベルの表示も自動で更新されます。

### よく使う標準コマンド

```tcl
puts [clock format [clock scan "2026-04-01 09:30" -format "%Y-%m-%d %H:%M"] -format "%Y年%m月%d日 %H:%M"]
                                              ;# 2026年04月01日 09:30
set t [clock scan "2026-04-01" -format "%Y-%m-%d"]
puts [clock format [clock add $t 1 day] -format "%m/%d"]   ;# 04/02
puts [info patchlevel]                        ;# 9.1.0 など
puts [info commands l*]                       ;# l で始まるコマンド一覧
puts [string is double "3.14"]                ;# 1
puts [lsort -dictionary {a10 a2 a1}]          ;# a1 a2 a10（数値部分を考慮）
puts [string length [encoding convertto utf-8 "日本"]]  ;# 6（UTF-8 のバイト数）
set dice [expr {int(rand() * 6) + 1}]         ;# 1〜6 の乱数
puts $tcl_platform(os)                        ;# Linux など
puts $env(HOME)                               ;# 環境変数
```

このほか、HTTP 通信の `http`、テストの `tcltest`、ZIP の中のファイルを扱う `zipfs`（9.0 以降）なども標準で使えます。JSON や CSV などは Tcllib の `json`・`csv` パッケージを使います。

### 練習問題

文章中の単語の出現回数を数え、多い順（同数なら単語の辞書順）に上位 3 件を `{単語 回数}` のリストで返すプロシージャ `top_words` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```tcl
proc top_words {text {n 3}} {
    set count {}
    foreach word [regexp -all -inline {[a-z']+} [string tolower $text]] {
        dict incr count $word
    }
    set pairs {}
    dict for {word c} $count {
        lappend pairs [list $word $c]
    }
    # 安定ソートを 2 回: まず単語の昇順、次に回数の降順
    set pairs [lsort -index 0 $pairs]
    set pairs [lsort -index 1 -integer -decreasing $pairs]
    return [lrange $pairs 0 [expr {$n - 1}]]
}

foreach pair [top_words "The cat and the hat. The END and the start"] {
    puts [join $pair " "]
}
# the 4
# and 2
# cat 1
```

`lsort -index` はリストの中のリストを、指定した位置の要素で並べ替えます。`lsort` は安定ソート（同じ値の順序を保つ）なので、「2 番目に優先するキー」で先に並べ、次に「最も優先するキー」で並べると複数キーの並べ替えになります。

</details>
