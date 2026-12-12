---
intro: Perl 5 の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードは use v5.40; から始まる完全なスクリプトなので、そのまま .pl ファイルに貼って perl コマンドで実行できます。
requires: Perl 5.40 以降（use v5.40 で strict・warnings・say・シグネチャ・try/catch がまとめて有効になるため。最新の安定版は 5.44 系）
resources:
  - { label: perldoc.perl.org（公式ドキュメント）, url: https://perldoc.perl.org/ }
  - { label: perldoc.jp（日本語訳）, url: https://perldoc.jp/ }
  - { label: Learn Perl（perl.org）, url: https://learn.perl.org/ }
  - { label: MetaCPAN（モジュール検索）, url: https://metacpan.org/ }
---

### はじめの一歩

`hello.pl` を作って実行します。先頭の `use v5.40;` は「Perl 5.40 の機能を使う」という宣言で、厳格モード（`strict`）と警告（`warnings`）、改行付きで出力する `say` などがまとめて有効になります。

```perl
use v5.40;

say "Hello, World!";
my $name = "Perl Monger";
say "こんにちは、$name さん";
```

```sh
perl hello.pl                    # ファイルを実行
perl -E 'say 1 + 2'              # 1 行だけ実行（-E は say などを有効にする）
perl -c hello.pl                 # 構文チェックだけ
```

文の終わりには `;` が必要で、ブロックは `{ }` で囲みます。変数は `my` で宣言します（`strict` が有効だと宣言なしの変数はエラーになります）。

### スカラー変数と数値

Perl の変数は先頭の記号（シジル）で種類を表します。1 つの値を入れる**スカラー**は `$` で始め、数値も文字列も入ります。

```perl
use v5.40;

my $count = 3;           # 数値
my $price = 1.5;
my $title = "Stacklas";  # 文字列
my $nothing;             # 値なし（undef）
use constant MAX_SIZE => 100;  # 定数

say 7 / 2, " ", int(7 / 2), " ", 7 % 2, " ", 2 ** 10;  # 3.5 3 1 1024
say "42" + 1;            # 43（文脈に応じて数値として扱われる）
say "3 apples" * 2;      # 6（警告「isn't numeric」が出る）
say defined $nothing ? "定義済み" : "undef";             # undef
say $nothing // "既定値";                                 # 既定値
say 1_000_000 + MAX_SIZE;                                 # 1000100
```

Perl では「値の型」よりも「演算子の種類」で扱いが決まります。数値の比較は `==`・`<`、文字列の比較は `eq`・`lt` のように演算子が分かれています。偽になるのは `0`・`""`・`"0"`・`undef` などで、それ以外は真です。

### 文字列

ダブルクォートの中では変数が展開され、シングルクォートではそのままです。連結は `.`、繰り返しは `x` です。

```perl
use v5.40;

my $lang = "perl";
say "$lang は " . length($lang) . " 文字";    # perl は 4 文字
say '$lang はそのまま';                        # $lang はそのまま
say uc($lang), " ", ucfirst($lang);            # PERL Perl
say "-" x 10;                                  # ----------
printf "%.2f|%5d|%s\n", 3.14159, 42, "ok";     # 3.14|   42|ok

say substr($lang, 1, 2);                       # er
say index($lang, "r");                         # 2
say join("-", split(/,/, "a,b,c"));            # a-b-c
say "abc" eq "abc" ? "同じ" : "違う";          # 同じ
say "10" == 10.0 ? "数値として等しい" : "違う";  # 数値として等しい
say trim("  spaces  "), "|";                   # spaces|（trim は 5.36 以降の組み込み）

my $text = <<~EOT;
    ヒアドキュメントでは $lang も展開されます
    <<~ を使うと先頭の字下げが取り除かれます
    EOT
print $text;
```

日本語などを文字単位で扱うときは、ソースに `use utf8;` を書き、出力側に `binmode STDOUT, ":encoding(UTF-8)";` を設定します。

### 配列

順序付きのリストは**配列**で、変数名は `@` で始めます。要素 1 つを取り出すときは、結果がスカラーなので `$` を使って `$nums[0]` と書きます。

```perl
use v5.40;

my @nums = (3, 1, 2);
push @nums, 5;                   # 末尾に追加
unshift @nums, 0;                # 先頭に追加
my $last = pop @nums;            # 末尾を取り出す
say "@nums";                     # 0 3 1 2（"" の中では空白区切りで展開）
say $nums[0], " ", $nums[-1];    # 0 2
say scalar(@nums), " ", $#nums;  # 4 3（要素数と最後の添字）

my @sorted = sort { $a <=> $b } @nums;   # 数値として並べ替え
say "@sorted";                           # 0 1 2 3
my @words = sort qw(banana apple cherry); # qw() は空白区切りの文字列リスト
say "@words";                            # apple banana cherry
say "@nums[1..2]";                       # 3 1（スライス）

my ($first, @rest) = (1, 2, 3, 4);       # リスト代入
say "$first / @rest";                    # 1 / 2 3 4
say join ",", reverse 1..5;              # 5,4,3,2,1
```

`sort` は既定で文字列として並べるので、数値を並べるときは `{ $a <=> $b }` を渡します。配列をスカラーとして評価すると要素数になる、というように Perl は**コンテキスト**（スカラーかリストか）で結果が変わる点が特徴です。

### ハッシュ

キーと値の組は**ハッシュ**で、変数名は `%` で始めます。要素を取り出すときは `$user{name}` と書きます。

```perl
use v5.40;

my %user = (name => "Ann", age => 20);
$user{email} = 'ann@example.com';          # 追加（@ を展開させないためシングルクォート）
say $user{name};                           # Ann
say $user{phone} // "未登録";              # 未登録
say exists $user{age} ? "age あり" : "なし"; # age あり
delete $user{email};

for my $key (sort keys %user) {            # ハッシュの順序は不定なので sort する
    say "$key=$user{$key}";                # age=20 / name=Ann
}

my %count;
$count{$_}++ for qw(a b a c a);            # 出現回数を数える定番の書き方
say join ", ", map { "$_:$count{$_}" } sort keys %count;  # a:3, b:1, c:1

while (my ($k, $v) = each %user) { }       # キーと値を 1 組ずつ取り出すこともできる
my %copy = (%user, age => 21);             # 上書きしたコピー
say $copy{age};                            # 21
```

### 条件分岐とループ

```perl
use v5.40;

my $score = 72;
if ($score >= 80) {
    say "A";
} elsif ($score >= 60) {
    say "B";                               # B
} else {
    say "C";
}

say "合格" if $score >= 60;                # 後置 if
say "要復習" unless $score >= 80;          # unless は if not と同じ
my $label = $score >= 60 ? "合格" : "不合格";

for my $i (0 .. 2) {                       # 範囲演算子
    print "$i ";                           # 0 1 2
}
print "\n";

for my ($key, $value) (a => 1, b => 2) {   # 2 つずつ取り出す（5.36 以降）
    say "$key=$value";
}

for (1 .. 6) {                             # 変数を省略すると $_ に入る
    next if $_ % 2;                        # 次の繰り返しへ
    last if $_ > 4;                        # ループを抜ける
    print "$_ ";                           # 2 4
}
print "\n";

my $n = 0;
$n++ while $n < 3;                         # 後置 while
say $n;                                    # 3
```

`$_` は「今扱っている値」を表す既定の変数で、`for`・`map`・`grep`・正規表現などが暗黙に使います。

### サブルーチンとシグネチャ

関数は `sub` で定義します。`use v5.36` 以降ではシグネチャ（引数リスト）が使えます。最後に評価した値が戻り値になります。

```perl
use v5.40;

sub greet ($name, $greeting = "こんにちは") {   # 既定値付きの引数
    return "$greeting、$name";
}
say greet("Larry");            # こんにちは、Larry
say greet("Ann", "やあ");      # やあ、Ann

sub total (@nums) {            # 残りの引数をすべて配列で受け取る
    my $sum = 0;
    $sum += $_ for @nums;
    $sum;                      # return を省略
}
say total(1, 2, 3);            # 6

sub min_max (@nums) {          # 複数の値はリストで返す
    my @s = sort { $a <=> $b } @nums;
    return ($s[0], $s[-1]);
}
my ($min, $max) = min_max(5, 3, 9);
say "$min $max";               # 3 9

sub tag ($name, %attrs) {      # 名前付き引数風にハッシュで受け取る
    my $a = join " ", map { qq($_="$attrs{$_}") } sort keys %attrs;
    return "<$name $a>";
}
say tag("a", href => "/", class => "link");  # <a class="link" href="/">

my $double = sub ($x) { $x * 2 };            # 無名関数
say $double->(21);                           # 42
```

### リファレンスと入れ子のデータ

配列やハッシュの中に配列やハッシュを入れるには、**リファレンス**（データへの参照）を使います。`[...]` は配列リファレンス、`{...}` はハッシュリファレンスを作ります。

```perl
use v5.40;

my $config = {
    name  => "stacklas",
    tags  => ["web", "cli"],
    db    => { host => "localhost", port => 5432 },
};

say $config->{name};             # stacklas
say $config->{tags}[1];          # cli（2 段目以降の -> は省略できる）
say $config->{db}{port};         # 5432
push $config->{tags}->@*, "oss"; # ->@* で配列として扱う（後置デリファレンス）
say join ",", $config->{tags}->@*;           # web,cli,oss
say scalar keys $config->{db}->%*;           # 2

my @matrix = ([1, 2], [3, 4]);
say $matrix[1][0];               # 3

my @users = (
    { name => "Ann", age => 30 },
    { name => "Bob", age => 25 },
);
for my $u (sort { $a->{age} <=> $b->{age} } @users) {
    say "$u->{name} ($u->{age})";  # Bob (25) / Ann (30)
}

say ref($config), " ", ref($config->{tags});  # HASH ARRAY
```

`\@array` や `\%hash` で既存の変数のリファレンスも作れます。サブルーチンに大きなデータを渡すときや、入れ子の JSON を扱うときはリファレンスが基本になります。

### 正規表現

Perl の正規表現は言語に組み込まれていて、`=~` で文字列に適用します。`m//` は検索、`s///` は置換、`tr///` は文字の置き換えです。

```perl
use v5.40;

my $date = "2026-04-01";
if ($date =~ /^(\d{4})-(\d{2})-(\d{2})$/) {
    say "年=$1 月=$2 日=$3";              # 年=2026 月=04 日=01
}

if ("user=ann id=42" =~ /user=(?<user>\w+)\s+id=(?<id>\d+)/) {
    say "$+{user} $+{id}";               # ann 42（名前付きキャプチャ）
}

my $s = "Hello World";
(my $t = $s) =~ s/World/Perl/;           # コピーしてから置換
say $t;                                  # Hello Perl
say $s =~ s/o/0/gr;                      # Hell0 W0rld（/r は置換後の文字列を返す）

my @nums = "v1.2.30" =~ /(\d+)/g;        # /g で全部取り出す
say "@nums";                             # 1 2 30

my $count = () = "banana" =~ /a/g;       # 一致した回数
say $count;                              # 3

(my $dna = "ATGC") =~ tr/ATGC/TACG/;     # 1 文字ずつ置き換え
say $dna;                                # TACG

say join "|", split /\s*,\s*/, "a , b,c";  # a|b|c
my $re = qr/(\w+)@(\w+)/;                # 正規表現をオブジェクトとして持ち回る
say $2 if 'ann@example' =~ $re;          # example
```

`/x` を付けると空白やコメントを入れて読みやすく書けます。`/i` は大文字・小文字を区別しない、`/m` は複数行モードです。

### ファイルの読み書き

`open` で 3 引数（ファイルハンドル・モード・パス）を指定します。失敗したら `or die` で止めるのが定番です。

```perl
use v5.40;
use utf8;                                # ソースコードを UTF-8 の文字として読む
binmode STDOUT, ":encoding(UTF-8)";      # 出力を UTF-8 にする

my $path = "/tmp/stacklas-perl.txt";

open(my $out, ">:encoding(UTF-8)", $path) or die "書き込めません: $!";
say $out "1行目";
say $out "ERROR 2行目";
close $out;

open(my $in, "<:encoding(UTF-8)", $path) or die "読めません: $!";
while (my $line = <$in>) {           # 1 行ずつ読む
    chomp $line;                     # 末尾の改行を取る
    say "$.: $line";                 # $. は行番号（1: 1行目 / 2: ERROR 2行目）
}
close $in;

open($in, "<:encoding(UTF-8)", $path) or die $!;
my @errors = grep { /ERROR/ } <$in>; # 全行をリストで読み、絞り込む
close $in;
print @errors;                       # ERROR 2行目

say -e $path ? "存在する" : "ない";  # ファイルテスト演算子
say -s $path;                        # 22（バイト数。日本語は 1 文字 3 バイト）
unlink $path;
```

`$!` には OS のエラーメッセージが入ります。ファイル名を引数で受け取るスクリプトなら、`while (<>)` と書くだけでコマンドライン引数のファイル（なければ標準入力）を順に読めます。

### エラー処理

`die` で例外を投げます。Perl 5.40 からは `try` / `catch` が正式な機能になりました。

```perl
use v5.40;

sub parse_port ($text) {
    die "数値ではありません: $text\n" unless $text =~ /^\d+$/;
    die "範囲外のポート番号: $text\n" unless $text >= 1 && $text <= 65535;
    return $text + 0;
}

for my $input ("8080", "http", "70000") {
    try {
        say parse_port($input);              # 8080
    }
    catch ($e) {
        print "エラー: $e";                  # エラー: 数値ではありません: http など
    }
}

my $ok = eval { die { code => 404 }; 1 };    # 古いコードでよく見る eval ブロック
say "失敗: $@->{code}" unless $ok;            # 失敗: 404（die にはリファレンスも渡せる）

warn "警告は標準エラーに出ます\n";
```

`die` のメッセージが改行で終わっていないと「at script.pl line 3.」のように場所が付け足されます。後片付け用の `finally` ブロックも書けますが、5.44 時点ではまだ実験的機能です。古いコードでは `eval { ... }` と `$@` で例外を扱います。

### モジュールと CPAN

`use モジュール名;` でモジュールを読み込みます。標準で付いてくるコアモジュールのほか、CPAN（Comprehensive Perl Archive Network）に 20 万を超えるモジュールが公開されています。

```perl
use v5.40;
use List::Util qw(sum max first uniq);   # 使う関数だけ取り込む
use POSIX qw(floor);

say sum(1 .. 10);                        # 55
say max(3, 9, 2);                        # 9
say first { $_ > 3 } (1, 5, 7);          # 5
say join ",", uniq(qw(a b a c));         # a,b,c
say floor(3.7);                          # 3
```

自作のモジュールは `lib/My/Greeter.pm` のように置き、`package` で名前空間を宣言します。

```perl
# lib/My/Greeter.pm
package My::Greeter;
use v5.40;
use Exporter 'import';
our @EXPORT_OK = qw(hello);

sub hello ($name) { "Hello, $name" }
```

```perl
# app.pl
use v5.40;
use lib 'lib';                    # 自作モジュールの置き場所を追加
use My::Greeter qw(hello);

say hello("CPAN");                # Hello, CPAN
```

```sh
cpanm JSON::XS                    # CPAN からモジュールを入れる
cpanm --installdeps .             # cpanfile に書いた依存をまとめて入れる
```

`use v5.38` 以降を宣言したモジュールは、昔必要だった末尾の `1;` を省略できます。

### オブジェクト指向

伝統的な Perl のクラスは、`package` とハッシュリファレンスを `bless` で結び付けて作ります。

```perl
use v5.40;

package Counter {
    sub new ($class, %args) {
        my $self = { value => $args{start} // 0 };
        return bless $self, $class;          # ハッシュをこのクラスのオブジェクトにする
    }
    sub increment ($self, $step = 1) {
        $self->{value} += $step;
        return $self;                        # 自分を返すとメソッドをつなげられる
    }
    sub value ($self) { $self->{value} }
}

my $c = Counter->new(start => 1)->increment->increment(5);
say $c->value;                               # 7
say ref $c;                                  # Counter
```

Perl 5.38 からは `class` 構文が実験的機能として入っています。フィールドとメソッドを宣言的に書けます。

```perl
use v5.40;
use experimental 'class';

class Point {
    field $x :param :reader = 0;             # :param でコンストラクタ引数、:reader で読み取りメソッド
    field $y :param :reader = 0;

    method to_string { "($x, $y)" }
    method move ($dx, $dy) {
        return Point->new(x => $x + $dx, y => $y + $dy);
    }
}

my $p = Point->new(x => 1, y => 2);
say $p->move(3, 4)->to_string;               # (4, 6)
say $p->x;                                   # 1
```

実際のプロジェクトでは、CPAN の Moo や Moose といったオブジェクト指向モジュールもよく使われます。

### ワンライナーとテキスト処理

Perl はコマンドラインで `sed` や `awk` の代わりにも使えます。よく使うオプションは `-n`（各行をループ）、`-p`（ループして出力）、`-l`（改行を自動処理）、`-a`（空白で分割して `@F` に入れる）、`-i`（ファイルをその場で書き換え）です。

```sh
# ERROR を含む行の数を数える
perl -ne '$n++ if /ERROR/; END { print "$n\n" }' app.log

# 1 列目（IP アドレス）ごとのアクセス数を多い順に
perl -lane '$c{$F[0]}++; END { print "$c{$_} $_" for sort { $c{$b} <=> $c{$a} } keys %c }' access.log

# CSV の 2 列目の合計
perl -F, -lane '$sum += $F[1]; END { print $sum }' sales.csv

# すべての .conf ファイルで設定値を置換（元ファイルを .bak で残す）
perl -pi.bak -e 's/^port=\d+/port=8080/' *.conf
```

`END { ... }` のブロックは入力をすべて読み終えた後に 1 回だけ実行されます。

### よく使う標準モジュール

```perl
use v5.40;
use JSON::PP;
use Time::Piece;
use Data::Dumper;
use File::Basename qw(basename dirname);
use File::Temp qw(tempfile);

my $json = JSON::PP->new->canonical->utf8;    # canonical でキーを並べて出力
my $data = $json->decode('{"tools":["perl","cpan"],"stars":5}');
say $data->{tools}[0];                        # perl
say $json->encode({ b => 2, a => [1, true] }); # {"a":[1,true],"b":2}

my $t = Time::Piece->strptime("2026-04-01 09:30", "%Y-%m-%d %H:%M");
say $t->strftime("%Y年%m月%d日 %H:%M");       # 2026年04月01日 09:30
say(($t + 86400)->strftime("%m/%d"));         # 04/02（秒単位で足す）

say basename("/var/log/app.log"), " ", dirname("/var/log/app.log");  # app.log /var/log

local $Data::Dumper::Sortkeys = 1;
local $Data::Dumper::Indent = 0;
say Dumper({ name => "Ann", tags => ["a"] }); # $VAR1 = {'name' => 'Ann','tags' => ['a']};

my ($fh, $filename) = tempfile(UNLINK => 1);  # 一時ファイル
say -e $filename ? "一時ファイルあり" : "なし"; # 一時ファイルあり
```

このほか `Getopt::Long`（コマンドライン引数）、`HTTP::Tiny`（HTTP 通信）、`Storable`（データの保存）、`Test::More`（テスト）なども標準で使えます。

### 練習問題

文章中の単語の出現回数を数え、多い順（同数なら単語の辞書順）に上位 3 件を「単語 回数」の形で表示するスクリプトを書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```perl
use v5.40;

sub top_words ($text, $n = 3) {
    my %count;
    $count{$_}++ for lc($text) =~ /[a-z']+/g;     # 単語ごとに数える
    my @sorted = sort { $count{$b} <=> $count{$a} || $a cmp $b } keys %count;
    return map { [$_, $count{$_}] } @sorted[0 .. $n - 1];
}

say "$_->[0] $_->[1]" for top_words("The cat and the hat. The END and the start");
# the 4
# and 2
# cat 1
```

`/g` 付きの正規表現をリストコンテキストで使うと、一致した文字列がすべてリストで返ります。`sort` のブロックでは `||` で比較をつなげると「回数の降順、同数なら単語の昇順」のような複数キーの並べ替えになります（`<=>` は数値、`cmp` は文字列の比較）。

</details>
