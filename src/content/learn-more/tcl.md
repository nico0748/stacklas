---
can:
  - { text: 外部コマンドが出し続ける数値を、流れるグラフのウィンドウにできる, see: コマンドの出力を折れ線にする窓 }
  - { text: 回路設計ツールを Tcl から動かし、条件を変えた結果を表にまとめられる, see: 回路の作り方を変えて規模を比べる }
  - { text: 何人もと同時に会話するサーバーを、スレッドなしで書ける, see: 会話の順に書くコルーチン }
  - { text: 利用者が書いた設定スクリプトを、ファイルにも通信にも触れさせずに実行できる, see: 設定ファイルを隔離して実行する }
  - { text: キーボードで答える前提のコマンドを、質問の中身を見ながら自動で操作できる, see: Expect で git add -p に答える }
checked: Tcl/Tk 9.1.0（ソースからビルド）と同梱の sqlite3 3.53.4 で実行。Yosys 0.33 と Expect 5.45.4 の例は、Ubuntu 24.04 のパッケージ（Tcl 8.6.14、Tcllib 1.21）で実行
---

## この言語ならではの書き方

### コマンドを組み立てて、あとで呼ぶ

> 引数を途中まで決めたコマンドをリストで持ち、タイマーや並べ替えに渡す。

```tcl
proc notify {room level text} { puts "$room \[$level\] $text" }

set alert [list notify #ops warn]        ;# 引数を 2 つまで決めておく
{*}$alert "disk 91%"                     ;# #ops [warn] disk 91%
after 0 [list {*}$alert "backup 完了"]
update                                   ;# #ops [warn] backup 完了

set steps {{string trim} {string map {_ -}} {string toupper}}
set value "  build_web "
foreach step $steps { set value [{*}$step $value] }
puts $value                              ;# BUILD-WEB
```

Tcl のコマンドは「名前と引数を並べたリスト」と同じ形です。`{*}` はリストを開いて、1 要素ずつ別の引数として置きます。`after`、`trace`、`lsort -command`、`chan event` なども、この「途中までのコマンド」を受け取ります。関数を値にする専用の型はありません。

組み立てには `"..."` ではなく `list` を使います。文字列でつなぐと、値の中の空白や `[ ]` が、実行のときにもう一度解釈されます。

```tcl
set file {a [puts 侵入] b.txt}            ;# 外から来たファイル名
catch {eval "string length $file"} msg   ;# 侵入（値の中の puts が動いた）
puts $msg                                ;# wrong # args: should be "string length string"
puts [eval [list string length $file]]   ;# 17
```

### uplevel で制御構文を増やす

> 「別のフォルダーで実行して必ず戻る」ような構文を、自分のコマンドとして足す。

```tcl
proc in_dir {dir body} {
    set old [pwd]
    cd $dir
    try { uplevel 1 $body } finally { cd $old }
}
proc do {body while cond} {
    while 1 {
        uplevel 1 $body
        if {![uplevel 1 [list expr $cond]]} break
    }
}

set start [pwd]
in_dir /usr { set found [glob share] }
puts "$found, [expr {[pwd] eq $start}]"          ;# share, 1

set size 1000
do { set size [expr {$size / 2}] } while {$size > 100}
puts $size                                       ;# 62
```

`{ … }` で渡した本体は、まだ実行されていない文字列です。`uplevel 1` はそれを呼び出し元の変数が見える場所で実行するので、本体の中の `found` や `size` は外の変数になります。`eval $body` と書くと `can't read "size": no such variable` になります。`do` の 2 つ目の引数 `while` は、見た目のためだけの語です。

本体の中の `return` は、そのままでは `in_dir` から戻るだけで、外側のプロシージャを抜けません。

```tcl
proc find {} { in_dir /tmp { return "見つけた" }; return "最後まで来た" }
puts [find]                                      ;# 最後まで来た

proc in_dir {dir body} {
    set old [pwd]
    cd $dir
    try { uplevel 1 $body } on return {value opts} {
        dict incr opts -level                    ;# もう 1 段外側から戻る
        return -options $opts $value
    } finally { cd $old }
}
puts [find]                                      ;# 見つけた
```

### 変数の書き込みに割り込む trace

> 普通の `set` をきっかけに、値の検査や、あとに続く計算を走らせる。

```tcl
array set cfg {port 8080 workers 2}
proc on_write {name key op} {
    upvar 1 $name var
    if {![string is integer -strict $var($key)]} { error "整数ではありません" }
    puts "$key → $var($key)"
}
trace add variable cfg write on_write

set cfg(port) 9000               ;# port → 9000
incr cfg(workers) 2              ;# workers → 4
catch {set cfg(port) http} msg
puts $msg                        ;# can't set "cfg(port)": 整数ではありません
puts $cfg(port)                  ;# http
```

`trace` は変数そのものに見張りを付けます。書き込む側は、見張りがあることを知らなくてかまいません。Tk の `-textvariable` が変数に合わせて表示を変えるのも、C の側から同じ見張りを付けているからです。`write` のほかに `read`（読まれる直前）と `unset` があり、`read` で値を入れれば「読むたびに計算される変数」になります。

`write` の見張りは、値が入ったあとに呼ばれます。そのため、エラーで断っても最後の行のように `http` が残ります。前の値に戻すには、正しかった値を別の変数に覚えておき、`error` の前に書き戻します。見張りが動いている間は、その変数への書き込みで同じ見張りが呼び直されることはありません。

### 組み込みコマンドの差し替え

> 既存のスクリプトを直さずに、外部コマンドの実行を「表示だけ」に変える。

```tcl
proc deploy {} {                         ;# 手を入れたくない既存のコード
    exec rsync -a dist/ web1:/srv/app
    exec ssh web1 systemctl restart app
}

rename exec real_exec
proc exec {args} { puts "実行しない: $args" }
deploy
# 実行しない: rsync -a dist/ web1:/srv/app
# 実行しない: ssh web1 systemctl restart app

rename exec {}                           ;# 空の名前にすると削除
rename real_exec exec
puts [exec echo 元どおり]                ;# 元どおり
```

`exec` も `if` も `proc` も予約語ではなく、名前の付いたコマンドです。`rename` で名前を変え、空いた名前に自分のプロシージャを置けます。同じファイルを 2 回読み込むと、`can't rename to "real_exec": command already exists` で止まるので、`info commands real_exec` で確かめてから行います。呼び出しを記録するだけなら、置き換えずに `trace add execution` を使います。

`string` や `dict` のようにサブコマンドを持つものは、名前とコマンドの対応表を読み書きできます。

```tcl
proc wrap_text {text width} {
    join [regexp -all -inline ".{1,$width}" $text] \n
}
set map [namespace ensemble configure string -map]
namespace ensemble configure string -map [dict replace $map wrap ::wrap_text]

puts [string wrap "0123456789" 4]
# 0123
# 4567
# 89
```

## 一歩進んだ記法

### 会話の順に書くコルーチン

> 何人もの相手を同時に待つサーバーを、1 人と話すような上から下への手順で書く。

```tcl
proc read_line {chan} {
    while {[gets $chan line] < 0} {
        if {[eof $chan]} { throw CLOSED "切断" }
        yield                                 ;# 次の行が届くまで、ここで止まる
    }
    return $line
}
proc serve {chan} {
    chan event $chan readable [info coroutine] ;# 届いたら、この続きを呼ぶ
    try {
        puts $chan "商品名は?"
        set item [read_line $chan]
        puts $chan "個数は?"
        set count [read_line $chan]
        puts $chan "$item を $count 個受け付けました"
    } trap CLOSED {} {
        puts "途中で切れました"
    } finally {
        close $chan
    }
}
proc accept {chan host port} {
    chan configure $chan -blocking 0 -buffering line
    coroutine client-$chan serve $chan        ;# 1 接続に 1 つ
}
socket -server accept -myaddr 127.0.0.1 7000
vwait forever
```

`order.tcl` として保存して動かし、別の 2 つの端末から `nc localhost 7000` でつなぎます。片方が品名だけ送って考えている間に、もう片方は最後まで進めます。

```text
A> 商品名は?          B> 商品名は?
A> りんご             B> 本
A> 個数は?            B> 個数は?
                      B> 1
                      B> 本 を 1 個受け付けました
A> 3
A> りんご を 3 個受け付けました
```

`coroutine` は、名前を付けてプロシージャを始めます。`yield` で止まると、同じ名前のコマンドを呼ぶたびに続きから動きます。`yield` は、呼び出しの奥にある `read_line` の中からでも全体を止められるので、`serve` に `async` のような印は要りません。ローカル変数の `item` も残ります。

`lsort -command` や `regsub -command` に渡したプロシージャの中では止まれず、`cannot yield: C stack busy` になります。

### 設定ファイルを隔離して実行する

> 設定に変数や繰り返しを書けるようにしつつ、ファイル操作や通信は使わせない。

設定ファイル `web.conf` も Tcl で書きます。

```tcl
set base 8000
foreach {name offset} {api 1 admin 2} {
    service $name {
        port [expr {$base + $offset}]
        workers 4
    }
}
```

```tcl
proc load_config {path} {
    set ::services {}
    set chan [open $path]
    set script [read $chan]
    close $chan

    set box [interp create -safe]             ;# exec、open、socket などがない処理系
    interp alias $box service {} add_service $box
    interp limit $box time -seconds [expr {[clock seconds] + 2}]
    try { $box eval $script } finally { interp delete $box }
    return $::services
}
proc add_service {box name body} {
    foreach key {port workers} { interp alias $box $key {} set_option $name $key }
    $box eval $body
}
proc set_option {name key value} {
    if {![string is integer -strict $value]} { error "$name の $key が数ではありません" }
    dict set ::services $name $key $value
}

dict for {name options} [load_config web.conf] { puts "$name: $options" }
# api: port 8001 workers 4
# admin: port 8002 workers 4
```

`interp create -safe` は、危険なコマンドを隠した別の処理系を同じプロセスの中に作ります。`interp alias` で渡したコマンドだけが、箱の外で動きます。自分で文法や解析器を作らなくても、入れ子のブロック、計算、コメントのある設定が読めます。設定ファイルに次の行を書くと、`load_config` はそれぞれのエラーで止まります。

| 書いた内容 | エラー |
| --- | --- |
| `exec rm -rf /srv` | `invalid command name "exec"` |
| `service x { port http }` | `x の port が数ではありません` |
| `while 1 {}` | `time limit exceeded` |

回数で止める `interp limit $box commands -value 1000` もありますが、中身が空のループは数えられず、止まりません。

### オブジェクト 1 つだけに機能を足す

> 動いているオブジェクトを、作り直さずに記録付きや読み取り専用へ切り替える。

```tcl
oo::class create Store {
    variable rows
    constructor {} { set rows {} }
    method put {key value} { dict set rows $key $value; return $value }
    method get {key} { dict getdef $rows $key "なし" }
}
oo::class create Traced {
    filter Trace                              ;# どのメソッドの前にも、これを通す
    method Trace {args} {
        set result [next {*}$args]
        puts "[lindex [self target] 1] $args → $result"
        return $result
    }
}
oo::class create ReadOnly {
    method put {args} { error "読み取り専用です" }
}

set a [Store new]
set b [Store new]
oo::objdefine $a mixin Traced
$a put tax 10                                 ;# put tax 10 → 10
$b put tax 8                                  ;# 何も出ない

oo::objdefine $a mixin ReadOnly
catch {$a put tax 0} msg
puts "$msg / [$a get tax]"                    ;# 読み取り専用です / 10
oo::objdefine $a mixin -clear
$a put tax 5
puts [$a get tax]                             ;# 5
```

`superclass` がクラスの親を決めるのに対し、`mixin` は元のクラスより手前に別のクラスを挟みます。`oo::objdefine` はその変更をオブジェクト 1 つだけに行い、`$b` には影響しません。中のデータはそのままです。`mixin ReadOnly` は、前に付けた `Traced` を置き換えます。残して足すときは `mixin -append ReadOnly` と書きます。

`filter` に指定したメソッドは、そのオブジェクトの全部の呼び出しに割り込みます。大文字で始まる `Trace` は外から呼べないメソッドになり、`$a Trace` は `unknown method "Trace"` で始まるエラーになります。

## 小さな実装例

### コマンドの出力を折れ線にする窓

> `ping` の応答時間やセンサーの値を、終わるのを待たずに描き続ける。

コマンドが 1 行出すたびに数値を抜き出し、新しい 61 個を折れ線で表示するプログラムです。`graph.tcl` として保存します。

```tcl
package require Tk

set command [lassign $argv pattern]      ;# 1 つ目は正規表現、残りは実行するコマンド
set values {}
wm title . $command
pack [ttk::label .status -textvariable status] -pady 4
pack [canvas .c -width 480 -height 160 -background white]

proc draw {values} {
    set max [tcl::mathfunc::max {*}$values]
    set ::status "最新 [lindex $values end] / 最大 $max"
    .c delete all
    if {[llength $values] < 2 || $max <= 0} return
    set points [lmap v $values x [lseq [llength $values]] {
        list [expr {$x * 8}] [expr {155 - 150.0 * $v / $max}]
    }]
    .c create line [concat {*}$points] -fill #2563eb -width 2
}
proc receive {chan} {
    if {[gets $chan line] < 0} {
        if {[eof $chan]} { close $chan }
        return
    }
    if {[regexp $::pattern $line -> value]} {
        lappend ::values $value
        set ::values [lrange $::values end-60 end]
        draw $::values
    }
}

set chan [open |$command]                ;# | を付けると、コマンドの出力を読める
chan configure $chan -blocking 0
chan event $chan readable [list receive $chan]
```

```sh
wish graph.tcl 'time=([\d.]+)' ping localhost
```

上に「最新 0.033 / 最大 0.077」のような文字（単位はミリ秒）、下に青い折れ線が出ます。右端まで届くと、左へ流れ始めます。

コマンドの出力も、ボタンや描き直しと同じイベントループに届きます。`ping` が次の行を出すまでの間もウィンドウは動かせて、スレッドは要りません。`exec ping` と書くと、`ping` が終わるまで画面が固まります。描き方は、毎回すべて消してから線を 1 本引くだけです。

### 回路の作り方を変えて規模を比べる

> 設計ツールの中で Tcl を動かし、合成を何度も繰り返して結果を表にする。

足し算と掛け算の回路を 3 種類の幅で合成し、使う部品の数を比べるプログラムです。FPGA は、書き換えられる論理素子（LUT）を並べた IC です。[Yosys](https://yosyshq.net/yosys/) は、Verilog で書いた回路を LUT などの部品に直すツールで、Tcl が組み込まれています。

```sh
sudo apt install yosys tcllib
```

```verilog
// mac.v
module mac #(parameter WIDTH = 8) (
    input  clk,
    input  [WIDTH-1:0] a, b,
    output reg [2*WIDTH-1:0] sum
);
    always @(posedge clk) sum <= sum + a * b;
endmodule
```

```tcl
# sweep.tcl
yosys -import                            ;# read_verilog などを Tcl のコマンドにする
package require json

proc cells {width args} {
    design -reset
    read_verilog mac.v
    chparam -set WIDTH $width mac        ;# 回路のパラメーターを差し替える
    synth_ice40 -top mac {*}$args        ;# iCE40 という FPGA 向けに合成
    tee -q -o stat.json stat -json
    set chan [open stat.json]
    set stat [json::json2dict [read $chan]]
    close $chan
    return [dict get $stat design num_cells_by_type]
}

puts [format "%6s %6s %6s %6s" bits LUT FF DSP]
foreach width {8 12 16} {
    foreach options {{} -dsp} {          ;# -dsp は、専用の乗算器を使う指定
        set row [cells $width {*}$options]
        set counts [lmap type {SB_LUT4 SB_DFF SB_MAC16} {
            expr {[dict exists $row $type] ? [dict get $row $type] : 0}
        }]
        puts [format "%6d %6d %6d %6d" $width {*}$counts]
    }
}
```

```sh
yosys -q -c sweep.tcl
```

```text
  bits    LUT     FF    DSP
     8    178     16      0
     8      0      0      1
    12    429     24      0
    12      0      0      1
    16    751     32      0
    16      0      0      1
```

普通に作ると、幅が 2 倍になるたびに LUT は約 4 倍になります。専用の乗算器（DSP）を使うと、どの幅でも 1 個に収まります。計算結果を覚えておく回路（FF）も DSP の中のものが使われ、0 個になりました。

回路設計のツールには、操作の言語として Tcl を採用したものが多くあります。AMD の Vivado、Altera の Quartus、Synopsys の Design Compiler などです。ツールの機能が 1 つずつ Tcl のコマンドになっているので、設定ファイル、繰り返し、結果の集計を同じ言語で書けます。Yosys には独自のスクリプト（`.ys`）もありますが、そちらには条件分岐も繰り返しもありません。

## ライブラリと組み合わせる

### SQLite の SQL に変数を渡す

> SQL の中に `$name` と書いたまま、値を安全に渡して結果を変数で受け取る。

[SQLite](/entries/sqlite/) は、もともと Tcl の拡張として作られました。Tcl の公式ソースに同梱され、Ubuntu では `sudo apt install libsqlite3-tcl` で入ります。

```tcl
package require sqlite3
sqlite3 db :memory:                      ;# db というコマンドができる
db eval {CREATE TABLE tool(name TEXT, kind TEXT, stars INTEGER)}
foreach {name kind stars} {vite build 68 esbuild build 38 "O'Reilly" book 1} {
    db eval {INSERT INTO tool VALUES($name, $kind, $stars)}
}

set min 30
db eval {SELECT name, stars FROM tool WHERE stars > $min ORDER BY stars} {
    puts "$name: $stars"                 ;# esbuild: 38 / vite: 68
}

proc slug {text} { regsub -all {[^a-z0-9]+} [string tolower $text] - }
db function slug slug                    ;# Tcl のプロシージャを SQL の関数にする
puts [db eval {SELECT slug(name) FROM tool WHERE kind = 'book'}]   ;# o-reilly

catch {
    db transaction {
        db eval {DELETE FROM tool}
        error "途中で失敗"
    }
}
puts [db onecolumn {SELECT count(*) FROM tool}]   ;# 3（取り消された）
```

`{ }` で囲んだ SQL の `$min` は、Tcl では置き換わらずに SQLite まで届きます。SQLite はそれをプレースホルダーとして扱い、同じ名前の Tcl の変数から値を取ります。結果の列も、列名と同じ変数に入ります。`db eval` の本体と `db transaction` は、`foreach` と同じように呼び出し元の変数が見える制御構文です。本体がエラーで抜けると、変更は取り消されます。

`"..."` で囲むと、先に Tcl が値を埋め込み、SQL インジェクションになります。

```tcl
set name "x' OR 1=1 --"
puts [db eval "SELECT count(*) FROM tool WHERE name = '$name'"]    ;# 3
puts [db eval {SELECT count(*) FROM tool WHERE name = $name}]      ;# 0
```

### Expect で git add -p に答える

> 1 件ずつ聞いてくる対話コマンドに、表示された内容を読んで返事をする。

Expect は、対話するコマンドを端末の代わりに操作する Tcl の拡張です。`sudo apt install expect` で入ります。下は、[Git](/entries/git/) の `git add -p` に答え、`console.log` を追加していない変更だけをコミットの候補に入れるスクリプトです。`stage.exp` として保存します。

```tcl
log_user 0                               ;# 相手の出力を画面に流さない
set timeout 10
array set count {y 0 n 0}

spawn git -c color.ui=false add -p
expect {
    -re {\(\d+/\d+\) Stage this hunk \[[^]]+\]\? $} {
        set hunk $expect_out(buffer)     ;# 前に一致したあとから、ここまでの出力
        set added [regexp {\n\+[^\n]*console\.log} $hunk]   ;# + の行にあるか
        set answer [expr {$added ? "n" : "y"}]
        incr count($answer)
        send "$answer\r"
        exp_continue                     ;# もう一度、この expect で待つ
    }
    timeout { puts "応答がありません: $expect_out(buffer)"; exit 1 }
    eof
}
puts "追加 $count(y) 件、見送り $count(n) 件"
```

離れた 3 か所を変え、うち 1 か所が `console.log("debug", v20);` の追加であるファイルで試した結果です。

```sh
expect stage.exp                         # 追加 2 件、見送り 1 件
git diff | grep '^+[^+]'                 # +console.log("debug", v20);
```

素の Tcl でも `open "|git add -p" r+` でやり取りはできます。`spawn` との違いは、相手から見て本物の端末につながっているように見えることです。`ssh` や `sudo` のパスワード入力のように、パイプを読まず端末に直接聞くコマンドにも答えられます。`expect` は、書いたパターンのどれかが届くまで待つ `switch` のように働きます。

`timeout` の行を書かないと、10 秒たっても返事がないとき、エラーにならずに次の行へ進みます。合わないパターンを書いたまま「成功」と表示されるので、`timeout` は毎回書きます。
