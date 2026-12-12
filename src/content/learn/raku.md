---
intro: Raku（旧称 Perl 6）の基本文法を、手を動かしながら上から順に読めるようにまとめています。Perl の流れをくむ言語ですが、Perl 5 との互換性はなく、別の言語として学ぶのが近道です。コードは .raku ファイルに保存して raku コマンドで実行できます。
requires: Rakudo 2024.09 以降（言語仕様 Raku 6.d。処理系は毎月リリースされ、最新は 2026.11）
playground: https://glot.io/new/raku
resources:
  - { label: Raku ドキュメント（公式）, url: https://docs.raku.org/ }
  - { label: Raku 入門（Raku Guide 日本語版）, url: https://raku.guide/ja/ }
  - { label: Course of Raku（無料のオンライン講座）, url: https://course.raku.org/ }
  - { label: raku.land（モジュールの検索）, url: https://raku.land/ }
---

### はじめの一歩

`hello.raku` を作って実行します。`say` は値を人が読みやすい形で表示して改行し、`put` は文字列として表示します。文末には `;` が必要です。

```raku
say "Hello, World!";
my $name = "Raku";
say "こんにちは、$name さん";
say [1, 2, 3];          # [1 2 3]
put [1, 2, 3];          # 1 2 3
note "これは標準エラー出力";
```

```sh
raku hello.raku          # ファイルを実行
raku -e 'say 1 + 2'      # 1 行だけ実行
raku -c hello.raku       # 構文チェックだけ
raku                     # 対話モード（REPL）
```

Raku の処理系は **Rakudo** で、MoarVM という仮想マシンの上で動きます。モジュールのインストーラー zef と一緒に入れるのが一般的です（`rakubrew` や Rakudo Star のインストーラーを使うと両方揃います）。

### 変数とシジル

変数は `my` で宣言し、名前の前の記号（**シジル**）で種類を表します。`$` は 1 つの値、`@` は配列、`%` はハッシュ、`&` はサブルーチンです。

```raku
my $count = 3;               # スカラー（1 つの値）
my @langs = <raku perl c>;   # 配列（<...> は空白区切りの文字列リスト）
my %age = alice => 30, bob => 25;  # ハッシュ
constant MAX = 100;          # 定数

say @langs[0], " ", @langs.elems;  # raku 3
say %age<alice>;                   # 30（<...> で文字列キーを指定）
say MAX;                           # 100
```

型を書かなくても動きますが、`my Int $x` のように型を付けると代入時にチェックされます（漸進的型付け）。小数は分数（`Rat`）として正確に計算されるので、`0.1 + 0.2` が `0.3` と等しくなります。

```raku
my Int $n = 42;
my Str $s = "42";
say $n.^name, " ", $s.^name;     # Int Str（.^name で型名）
say 0.1 + 0.2 == 0.3;            # True
say (1/3).^name, " ", 1/3 + 1/6; # Rat 0.5
say 7 div 2, " ", 7 % 2, " ", 2 ** 100;  # 3 1 1267650600228229401496703205376
say "42" + 1, " ", 42 ~ "!";     # 43 42!（+ は数値、~ は文字列の連結）
say $s.Int + 1;                  # 43
```

値が無いことは型オブジェクト（例: `Any`）で表し、`.defined` で確かめます。

```raku
my $x;
say $x.defined;          # False
say $x // "既定値";      # 既定値（// は未定義なら右側を使う）
```

### 文字列

ダブルクォートの中では `$変数` や `{式}` が展開されます。シングルクォートでは展開されません。連結は `~`、繰り返しは `x` です。

```raku
my $lang = "raku";
say "{$lang.uc} は {$lang.chars} 文字";   # RAKU は 4 文字
say '$lang はそのまま';                   # $lang はそのまま
say "ab" ~ "cd", " ", "-" x 5;            # abcd -----
say sprintf("%.2f|%5d|%s", 3.14159, 42, "ok");  # 3.14|   42|ok
say 3.14159.fmt("%.3f");                  # 3.142

my $s = "  a,b,c  ";
say $s.trim.split(",");              # (a b c)
say "the quick brown fox".words;     # (the quick brown fox)
say "hello".comb;                    # (h e l l o)
say $lang.contains("ak"), " ", $lang.starts-with("ra");  # True True
say $lang.subst("r", "R"), " ", $lang.flip;              # Raku ukar
say $lang.substr(1, 2), " ", "日本語".chars;             # ak 3
```

複数行の文字列はヒアドキュメント `q:to/終端/`（展開なし）か `qq:to/終端/`（展開あり）で書きます。終端行のインデントは自動で取り除かれます。

```raku
my $who = "Camelia";
my $text = qq:to/END/;
    Hello, $who!
    Welcome to Raku.
    END
print $text;
```

### 条件分岐

`if` / `elsif` / `else` の条件に丸かっこは不要です。三項演算子は `?? !!` と書きます。

```raku
my $score = 72;
if $score >= 80 {
    say "A";
}
elsif $score >= 60 {
    say "B";
}
else {
    say "C";
}

say $score >= 60 ?? "合格" !! "不合格";  # 合格
say "要注意" unless $score >= 80;        # 後置の unless
say 0 < $score < 100;                    # True（比較を連鎖できる）
```

`given` / `when` で値を照合（スマートマッチ `~~`）して分岐します。範囲・型・正規表現などをそのまま書けます。

```raku
sub classify($v) {
    given $v {
        when Int      { "整数" }
        when /^\d+$/  { "数字だけの文字列" }
        when 1..10    { "範囲内" }
        default       { "その他" }
    }
}
say classify(5);      # 整数
say classify("123");  # 数字だけの文字列
say classify(2.5);    # 範囲内
say classify("x");    # その他
```

`with` は「値が定義されていれば」実行する `if` です。

```raku
my %conf = port => 8080;
with %conf<port> { say "port: $_" }       # port: 8080
without %conf<host> { say "host は未設定" } # host は未設定
```

### ループと範囲

`for` は要素を `->` の後ろの変数に受け取ります。変数を書かなければ `$_` に入ります。`^5` は `0..^5`（0 から 4）の省略形です。

```raku
for 1..3 -> $i {
    say "i = $i";
}
for <a b c>.kv -> $idx, $v {   # .kv で添字と値を交互に取り出す
    say "$idx: $v";
}
for ^3 { .say }                # 0, 1, 2 を 1 行ずつ（.say は $_.say の略）

my $n = 0;
while $n < 3 { $n++ }
say $n;                        # 3

loop (my $i = 0; $i < 3; $i++) {   # C 風のループ
    next if $i == 1;
    print $i;
}
print "\n";                    # 02
```

範囲や数列は遅延評価なので、無限の数列も書けます。

```raku
say (1..10).grep(* %% 2);      # (2 4 6 8 10)（%% は「割り切れる」）
say (1, 2, 4 ... 64);          # (1 2 4 8 16 32 64)（等比数列を推測）
my @fib = 1, 1, * + * ... *;   # 無限のフィボナッチ数列
say @fib[^10];                 # (1 1 2 3 5 8 13 21 34 55)
```

### サブルーチンとシグネチャ

`sub` で関数を定義します。引数の並び（シグネチャ）に型・既定値・名前付き引数（`:$name`）を書けます。最後に評価した値が戻り値です。

```raku
sub greet(Str $name, Str :$greeting = "こんにちは") {
    "$greeting、{$name}さん";
}
say greet("Alice");                     # こんにちは、Aliceさん
say greet("Bob", greeting => "やあ");   # やあ、Bobさん
say greet("Carol", :greeting<おはよう>); # おはよう、Carolさん

sub total(*@nums) { [+] @nums }         # *@ は可変長引数
say total(1, 2, 3, 4);                  # 10

sub half(Int $n where * %% 2) { $n div 2 }   # where で値の条件を付ける
say half(10);                           # 5
```

同じ名前で引数の型や数が違う関数を `multi` で並べると、呼び出し時に合うものが選ばれます（多重ディスパッチ）。

```raku
multi area(Int $side)          { $side * $side }
multi area(Int $w, Int $h)     { $w * $h }
multi area(Str $s)             { "数値を渡してください: $s" }

say area(3);        # 9
say area(3, 4);     # 12
say area("x");      # 数値を渡してください: x

multi fact(0)  { 1 }
multi fact(Int $n) { $n * fact($n - 1) }
say fact(20);       # 2432902008176640000
```

無名関数は `-> $x { ... }` か、`*` を使った短い書き方（Whatever コード）で作ります。

```raku
my &double = -> $x { $x * 2 };
say double(21);              # 42
say (1..5).map(* ** 2);      # (1 4 9 16 25)
say <b c a>.sort({ $^b cmp $^a });  # (c b a)（$^a $^b はプレースホルダ引数）
```

### 配列とハッシュ

```raku
my @nums = 3, 1, 4, 1, 5;
@nums.push(9);
say @nums.elems, " ", @nums.sort, " ", @nums.unique;  # 6 (1 1 3 4 5 9) (3 1 4 5 9)
say @nums.map(* * 10);               # (30 10 40 10 50 90)
say @nums.grep(* > 2).sum;           # 21
say @nums.max, " ", @nums.minmax;    # 9 1..9
say @nums.head(2), " ", @nums.tail;  # (3 1) 9
say @nums.rotor(2);                  # ((3 1) (4 1) (5 9))（2 個ずつに区切る）

my %stock = apple => 3, banana => 5;
%stock<cherry> = 7;
say %stock<apple>, " ", %stock.elems;     # 3 3
say %stock<grape>:exists;                 # False
say %stock<grape> // 0;                   # 0
for %stock.sort(*.key) -> (:$key, :$value) {
    say "$key=$value";
}
say %stock.values.sum;                    # 15
```

`Bag`（重複を数える集合）や `Set` も組み込みで使えます。

```raku
my $bag = <a b a c a b>.Bag;
say $bag<a>, " ", $bag.sort(-*.value).head(2);   # 3 (a => 3 b => 2)
say <a b c>.Set ∩ <b c d>.Set;                   # Set(b c)
```

### 演算子とメタ演算子

演算子を「リスト全体に」「要素ごとに」適用する**メタ演算子**が Raku の特徴です。

```raku
say [+] 1..10;               # 55（[op] で畳み込み）
say [*] 1..5;                # 120
say [max] 3, 9, 2;           # 9
say (1, 2, 3) »+« (10, 20, 30);   # (11 22 33)（» « で要素ごと）
say (1, 2, 3) »*» 2;              # (2 4 6)
say <a b c> Z~ <1 2 3>;           # (a1 b2 c3)（Z で 2 つのリストを組み合わせる）
say <x y> X~ 1..2;                # (x1 x2 y1 y2)（X で全組み合わせ）
say [\+] 1..5;                    # (1 3 6 10 15)（途中経過も残す）
```

**ジャンクション**（`any` / `all`）を使うと「どれかが」「すべてが」を 1 つの式で書けます。

```raku
my $ext = "png";
say "画像" if $ext eq any(<png jpg gif>);   # 画像
say so all(3, 5, 7) > 2;                    # True
```

### クラスとロール

`class` の中で `has $.名前` と書くと、属性と読み取り用のメソッドが同時にできます。`is rw` を付けると書き換えも可能になります。コンストラクタ `new` は名前付き引数で属性を受け取ります。

```raku
class Point {
    has $.x = 0;
    has $.y = 0;
    method dist() { sqrt($!x ** 2 + $!y ** 2) }   # $! はクラス内から属性を直接参照
    method gist() { "Point($!x, $!y)" }           # say したときの表示
}

my $p = Point.new(x => 3, y => 4);
say $p.x, " ", $p.dist;   # 3 5
say $p;                   # Point(3, 4)

class Counter {
    has Int $.count is rw = 0;
}
my $c = Counter.new;
$c.count++;
say $c.count;             # 1
```

継承は `is`、機能の部品化は**ロール**（`role` と `does`）で行います。ロールは Ruby のモジュールや Java のインターフェース（実装付き）に近いものです。

```raku
role Greeter {
    method greet() { "こんにちは、{self.name}です" }
}

class Animal {
    has $.name;
    method speak() { "..." }
}

class Dog is Animal does Greeter {
    method speak() { "ワン" }
}

my $d = Dog.new(name => "ポチ");
say $d.speak;            # ワン
say $d.greet;            # こんにちは、ポチです
say $d ~~ Animal, " ", $d.does(Greeter);  # True True
```

### 例外処理

`die` で例外を投げ、`try` の中の `CATCH` ブロックで受け取ります。`CATCH` の中では例外が `$_` に入るので、`when` で種類ごとに処理を分けます。

```raku
sub parse-age($s) {
    die "数値ではありません: $s" unless $s ~~ /^\d+$/;
    $s.Int;
}

try {
    say parse-age("20");
    say parse-age("abc");
    CATCH {
        default { say "エラー: ", .message }
    }
}
# 20
# エラー: 数値ではありません: abc

my $r = try parse-age("x");      # 失敗すると Nil になり、例外は $! に入る
say $r // "失敗", " / ", $!.message;  # 失敗 / 数値ではありません: x
```

独自の例外は `Exception` を継承したクラスで作ります。

```raku
class X::Stock is Exception {
    has $.item;
    method message() { "在庫切れ: $!item" }
}

try {
    X::Stock.new(item => "りんご").throw;
    CATCH {
        when X::Stock { say "対応: ", .message }
    }
}
# 対応: 在庫切れ: りんご
```

`fail` は呼び出し側が値を使った時点で例外になる「遅延した失敗」（`Failure`）を返します。`with` や `//` で確かめれば例外になりません。

### 正規表現とグラマー

Raku の正規表現は空白を無視する読みやすい書き方で、`$<名前>=[...]` で名前付きの取り出しができます。

```raku
my $date = "2026-12-12";
if $date ~~ / $<y>=[\d ** 4] '-' $<m>=[\d\d] '-' $<d>=[\d\d] / {
    say "年: $<y> 月: $<m> 日: $<d>";   # 年: 2026 月: 12 日: 12
}

say "v1.2.30".comb(/\d+/);                  # (1 2 30)
say "a1b22c333".subst(/\d+/, "#", :g);      # a#b#c#
my $s = "hello world";
$s ~~ s/world/Raku/;                        # その場で置換
say $s;                                     # hello Raku
```

正規表現を組み合わせた**グラマー**で、小さな言語や設定ファイルのパーサーを書けます。

```raku
grammar KeyValue {
    token TOP   { <pair>+ %% \n }
    token pair  { <key> \h* '=' \h* <value> }
    token key   { \w+ }
    token value { \N+ }
}

my $m = KeyValue.parse("host=localhost\nport=8080");
for $m<pair> -> $p {
    say "$p<key> => $p<value>";
}
# host => localhost
# port => 8080
```

### 並行処理（Promise と hyper）

`start` でブロックを別スレッドで実行して `Promise` を受け取り、`await` で結果を待ちます。

```raku
my @jobs = (1..3).map(-> $n {
    start { sleep 0.1 * $n; $n * 10 }
});
say await @jobs;                 # (10 20 30)

say (1..8).hyper.map(* ** 2).list;   # (1 4 9 16 25 36 49 64)（順序は保たれる）
```

`hyper` は順序を保ったまま並列に処理し、`race` は順序を気にしない代わりに速く処理します。

### モジュールと zef

モジュールは `lib/Greeting.rakumod` のように置き、`unit module` で宣言して、公開するものに `is export` を付けます。

```raku
# lib/Greeting.rakumod
unit module Greeting;

sub hello(Str $name) is export {
    "Hello, $name!";
}
```

```raku
# main.raku
use lib 'lib';
use Greeting;

say hello("Raku");   # Hello, Raku!
```

公開されているモジュールは zef でインストールします。依存関係は `META6.json` に書きます。

```sh
zef install JSON::Fast     # モジュールをインストール
zef search CSV             # 検索
zef install --deps-only .  # META6.json の依存だけを入れる
zef test .                 # t/ のテストを実行
```

### MAIN でコマンドラインツールを作る

`MAIN` という名前のサブルーチンを書くと、コマンドライン引数がシグネチャに沿って解析され、使い方（`--help`）も自動で作られます。

```raku
# greet.raku
sub MAIN(Str $name, Int :$times = 1, Bool :$loud = False) {
    my $msg = "Hello, $name!";
    $msg .= uc if $loud;
    say $msg for ^$times;
}
```

```sh
raku greet.raku Alice                    # Hello, Alice!
raku greet.raku --times=2 --loud Bob     # HELLO, BOB! が 2 行
raku greet.raku --help                   # 使い方を表示
```

### よく使う組み込み機能

ファイル操作・日付・JSON 風の構造などは組み込みのメソッドで扱えます。

```raku
my $file = "/tmp/raku-demo.txt";
spurt $file, "one\ntwo\nthree\n";        # ファイルに書き込む
say $file.IO.lines.elems;                # 3
say $file.IO.slurp.lines[1];             # two
for $file.IO.lines.kv -> $i, $line {
    say "{$i + 1}: $line" if $i < 2;
}
# 1: one
# 2: two
$file.IO.unlink;                         # 削除

my $d = Date.new("2026-04-01");
say $d + 30, " ", $d.day-of-week;        # 2026-05-01 3（水曜日）
say Date.new("2026-12-31") - $d;         # 274（日数の差）
say DateTime.new("2026-04-01T09:30:00Z").hour;  # 9

say (1..10).pick(3).elems;               # 3（ランダムに 3 つ選ぶ）
say "a-b-c".split("-").join("+");        # a+b+c
say 1234567.polymod(10 xx *).sum;        # 28（各桁の合計）
say %*ENV<HOME>:exists;                  # True（環境変数）
```

この他に、`run`（外部コマンドの実行）、`Proc::Async`（非同期の外部コマンド）、`IO::Socket::INET`（ソケット通信）、`Supply`（イベントの流れ）なども組み込みで使えます。JSON は zef で `JSON::Fast` を入れるのが定番です。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を「単語 => 回数」のペアで返すサブルーチン `top-words($text)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```raku
sub top-words(Str $text, Int $n = 3) {
    $text.lc
         .comb(/<[a..z']>+/)        # 英字とアポストロフィの並びを取り出す
         .Bag                       # 単語ごとの出現回数を数える
         .sort({ -.value, .key })   # 回数の多い順、同数なら辞書順
         .head($n);
}

say top-words("The cat and the hat. The END and the start");
# (the => 4 and => 2 cat => 1)
```

`.Bag` は要素ごとの個数を数えた集合を作り、`.sort` には「並べ替えのキー」を返すブロックを渡せます。キーをリスト `(-.value, .key)` にすると「回数の降順、同数なら単語の昇順」になります。

</details>
