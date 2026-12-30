---
can:
  - { text: 「ERROR の行のうち、番号や IP だけが違うもの」をまとめて数えられる, see: 似たエラーをまとめて数える }
  - { text: 置換式を引数で受け取る、自分用の一括リネームコマンドを作れる, see: 置換式を渡せる一括リネーム }
  - { text: 自分を複製して仕事を分け、CPU を何コアも使ってファイルを調べられる, see: 手分けして重複ファイルを探す }
  - { text: PNG や通信のデータのようなバイト列を、1 行の型紙で組み立てて読み取れる, see: pack と unpack でバイト列を扱う }
  - { text: 画面のテンプレートまで 1 ファイルに入った Web アプリを動かせる, see: Mojolicious::Lite の Web アプリ }
checked: Perl 5.44.0 で実行。Mojolicious 9.55、DBI 1.656、DBD::SQLite 1.79、Moo 2.005、Type::Tiny 2.010、Test2::V0 1.302219
---

## この言語ならではの書き方

### 受け取る側が決めるコンテキスト

> 同じ関数が、受け取り方によって「先頭の 1 つ」と「全部」を返し分ける。

```perl
use v5.40;

my %query = (name => ["ann", "role", "admin"]);  # ?name=ann&name=role&name=admin
sub param ($key) {
    my @values = ($query{$key} // [])->@*;
    return wantarray ? @values : $values[0];     # リストなら全部、スカラーなら先頭だけ
}

my $one  = param("name");                        # 1 つの値で受ける → スカラーコンテキスト
my @many = param("name");                        # 並びで受ける → リストコンテキスト
say "$one / @many";                              # ann / ann role admin

my $now   = gmtime 0;
my @parts = gmtime 0;
say "$now / @parts";                 # Thu Jan  1 00:00:00 1970 / 0 0 0 1 0 70 4 0 0

my %user = (role => "guest", name => param("name"));
say "$user{name}: $user{role}";                  # ann: admin
%user = (role => "guest", name => scalar param("name"));
say "$user{name}: $user{role}";                  # ann: guest
```

Perl の式は、値を 1 つ求められているのか、並びを求められているのかを知ったうえで動きます。決めるのは受け取る側です。`my $x =` や `.` の隣はスカラー、`my @x =`、`my ($x) =`、関数の引数、ハッシュや配列を作る `( )` の中はリストになります。関数の中では `wantarray` で見分けられます。

最後の例では、`( )` の中に置いた `param("name")` が 3 つの値に広がり、`role => "admin"` という組ができて権限が上書きされました。CGI スクリプトで長く使われた CGI.pm の `param` もこの作りで、2014 年に Bugzilla で見つかった脆弱性（CVE-2014-1572）の原因にもなりました。リストの中で 1 つだけほしいときは `scalar` を付けます。

### ハッシュスライスで何列も取る

> キーをいくつも並べて、まとめて代入、取り出し、削除をする。

```perl
use v5.40;

my @cols = qw(name price stock);
my %item;
@item{@cols} = split /,/, "apple,120,30";        # 3 つのキーへ一度に代入
say $item{price};                                # 120
say join "/", @item{qw(name stock)};             # apple/30

my %public = %item{qw(name price)};              # % なら、キーと値の組で抜き出す
say join ",", sort keys %public;                 # name,price

my $row = \%item;
my ($name, $stock) = $row->@{qw(name stock)};    # リファレンスから取る書き方
my @removed = delete @item{qw(price stock)};
say "@removed / @{[ keys %item ]}";              # 120 30 / name

my %seen;
@seen{qw(perl awk sed)} = ();                    # キーだけを作り、集合として使う
say join ",", grep { !exists $seen{$_} } qw(perl raku);   # raku
```

先頭の記号は変数の種類ではなく、「何を取り出すか」を表します。同じ `%item` でも、値 1 つなら `$item{name}`、値の並びなら `@item{…}`、組の並びなら `%item{…}` です。かっこのほうが元の種類を表していて、`{ }` ならハッシュ、`[ ]` なら配列から取ります。`@nums[0, 1] = @nums[1, 0]` は配列の要素の入れ替えです。

値 1 つのつもりで `my $x = @item{name}` と書いても動きますが、`Scalar value @item{"name"} better written as $item{"name"}` と警告されます。

### 触ると生える入れ子のデータ

> グループ分けや木構造を、途中の入れ物を用意せずに組み立てる。

```perl
use v5.40;

my %team;
while (my $line = <DATA>) {
    my ($group, $name, $hours) = split " ", $line;
    $team{$group}{hours}{$name} += $hours;       # 途中のハッシュは自動で作られる
    push $team{$group}{log}->@*, $hours;         # 配列も同じ
}
say $team{web}{hours}{ann};                      # 7
say "@{ $team{web}{log} }";                      # 3 5 4

my %tree;
for my $path (qw(src/app/main.pl src/lib/DB.pm README.md)) {
    my $node = \%tree;
    $node = $node->{$_} //= {} for split m{/}, $path;
}
say join ",", sort keys $tree{src}->%*;          # app,lib

say "infra に ann はいない" unless $team{infra}{hours}{ann};
say join ",", sort keys %team;                   # db,infra,web

__DATA__
web ann 3
web bob 5
db ann 2
web ann 4
```

まだ値のない場所を `{ }` や `[ ]` や `->@*` でたどると、必要なハッシュや配列がその場で作られて入ります。これを自動有効化（autovivification）といいます。`__DATA__` から下はプログラムではなく、`DATA` というファイルハンドルで読めるデータです。

最後の 2 行のように、調べただけでも途中の `infra` が作られます。`exists $team{infra}{hours}{ann}` と書いても同じです。キーを増やしたくないときは、`$team{infra} && …` のように外側から順に確かめます。

### 置換の右側に式を書く

> `s///e` で、一致した部分を計算の結果に置き換える。

```perl
use v5.40;

say "v1.9.3" =~ s/(\d+)$/$1 + 1/er;                          # v1.9.4
say "margin: 16px 8px" =~ s!(\d+)px!$1 / 16 . "rem"!ger;     # margin: 1rem 0.5rem

sub comma ($n) { $n =~ s/(?<=\d)(?=(?:\d{3})+$)/,/gr }       # 3 桁ごとの位置に , を入れる

my %var  = (name => "Ann", total => 1234567);
my $mail = "{name} 様、合計は {total} 円です。{coupon}";
say $mail =~ s<\{(\w+)\}>{
    my $value = $var{$1} // "[$1 は未設定]";
    $value =~ /^\d+$/ ? comma($value) : $value;
}ger;
# Ann 様、合計は 1,234,567 円です。[coupon は未設定]
```

`e` を付けると、右側は文字列ではなく Perl のコードになり、一致するたびに実行されます。区切りの記号は `/` でなくてもよく、`s<…>{…}` のように別々のかっこを使うと、右側を何行にも書けます。値を埋め込むだけのテンプレートなら、これで足ります。

`$1` は「最後に成功した照合」の結果です。照合に失敗しても空にならず、前の値が残ります。

```perl
use v5.40;

for my $line ("id=7", "名前なし") {
    $line =~ /id=(\d+)/;
    say "$line → $1";
}
# id=7 → 7
# 名前なし → 7
```

`if ($line =~ …) { … }` の中で読むか、`my ($id) = $line =~ /id=(\d+)/;` と受け取ります。後者は、失敗すると `undef` になります。

### local で特殊変数を一時的に変える

> 行の区切りや環境変数を、このブロックから呼ぶ関数の中まで含めて差し替える。

```perl
use v5.40;

our $depth = 0;
sub note ($message) { say "  " x $depth, $message }
sub step ($name, $code) {
    note($name);
    local $depth = $depth + 1;           # ブロックを抜けると元に戻る
    $code->();
}
step build => sub {
    note("compile");
    step test => sub { note("unit") };
};
note("done");
# build
#   compile
#   test
#     unit
# done

sub slurp ($path) {
    open my $in, "<", $path or die "$path: $!";
    local $/;                            # 行の区切りを「なし」にする
    return scalar <$in>;                 # ファイル全体が 1 行として返る
}
{
    local $ENV{TZ} = "Asia/Tokyo";       # ハッシュの 1 要素だけでも使える
    print `date -d \@0 +%H:%M`;          # 09:00（GNU の date。macOS は date -r 0）
}
print `date -d \@0 +%H:%M`;              # 00:00（元の TZ が UTC のとき）
```

`my` の変数は、宣言したブロックの中に書いたコードからしか見えません。`local` は既にあるグローバル変数の値を一時的に置き換えるので、離れた場所にある `note` からも新しい値が見えます。例外で抜けたときも元に戻ります。

Perl の動きは `$/`（入力の区切り）、`$,`（出力の区切り）、`%ENV`、`%SIG` などのグローバル変数で決まります。`$/ = undef;` とだけ書くと、あとから行ごとに読むはずの別のコードまで、全体を 1 行として読みます。自分の変数には `my` を使い、`local` はこうした変数のために取っておきます。

### 行の範囲を選ぶフリップフロップ

> 「この行からあの行まで」を、状態を覚える変数なしで書く。

```perl
use v5.40;

while (my $line = <DATA>) {
    my $n = $line =~ /^## 1\.1/ .. $line =~ /^## 1\.0/;
    print "$n: $line" if $n;
}
# 1: ## 1.1
# 2: - 検索を追加
# 3: - 日付の誤りを修正
# 4E0: ## 1.0

__DATA__
# 変更履歴
## 1.1
- 検索を追加
- 日付の誤りを修正
## 1.0
- 公開
```

`1 .. 5` で並びを作る `..` は、スカラーコンテキストでは別の演算子になります。左の条件が真になるとオンに変わり、右の条件が真になる行までオンのままです。オンの間は 1 からの通し番号を返し、最後の行だけ `4E0` のように `E0` が付きます。数としては 4 のままなので、`$n > 1 && $n !~ /E0/` で両端の行を除けます。

両側が数値の定数なら行番号 `$.` と比べるので、`perl -ne 'print if 10 .. 20' app.log` は 10〜20 行目を表示します。始まりと終わりが同じ印のときは、同じ行で右側を調べない `...` を使います。

## 一歩進んだ記法

### 自作のブロック構文を作る

> `retry { … } times => 5` のように、組み込みの構文に見える関数を書く。

```perl
use v5.40;

sub retry :prototype(&@) ($code, %opt) {
    for my $n (1 .. $opt{times}) {
        try { return $code->($n) }                 # retry の戻り値になる
        catch ($e) {
            print "$n 回目: $e";
            die $e if $n == $opt{times};
        }
    }
}

my $body = retry { die "503\n" if $_[0] < 3; "OK" } times => 5;
say $body;
# 1 回目: 503
# 2 回目: 503
# OK
```

`:prototype(&@)` は、呼び出しの読み方をコンパイラに伝える印です。`&` を先頭に置くと、`sub` を書かずに `{ }` だけで無名関数を渡せて、直後のカンマも要りません。`List::Util` の `first { … } @list` も同じ仕組みです。読み方が変わるのは宣言より後ろだけなので、`retry` の定義を呼び出しの下に移すと `syntax error at …, near "retry { "` になります。

プロトタイプは引数の型を調べるものではありません。`$` は「スカラーコンテキストで評価する」という意味になり、配列を渡すと要素数に変わります。

```perl
use v5.40;

sub total :prototype($$) ($x, $y) { $x + $y }
my @price = (100, 250);
say total(@price, 1);                              # 3（配列は 2 になった）
```

普通の関数にはシグネチャだけを書き、プロトタイプはブロックを受け取る関数に使います。

### 実行中に関数を置き換える型グロブ

> 名前だけが違う関数をまとめて作り、テストの間だけ関数を差し替える。

```perl
use v5.40;

package Log {
    my %level = (debug => 0, info => 1, error => 2);
    our $min = "info";
    for my $name (keys %level) {
        no strict "refs";                          # 文字列を名前として使うため
        *{"main::log_$name"} = sub (@message) {    # main に関数を置く
            say "[$name] @message" if $level{$name} >= $level{$min};
        };
    }
}
log_info("開始");                                   # [info] 開始
log_debug("表示されない");
{ local $Log::min = "debug"; log_debug("表示される") }   # [debug] 表示される

package Rate { sub usd { die "通信が要ります\n" } }
sub yen ($usd) { $usd * Rate::usd() }
{
    no warnings "redefine";
    local *Rate::usd = sub { 150 };                # このブロックの間だけ差し替える
    say yen(3);                                    # 450
}
try { yen(3) } catch ($e) { print $e }             # 通信が要ります
```

パッケージの関数は、名前から実体を引く表（シンボルテーブル）に入っています。`*名前` はその表の 1 行を指す型グロブで、関数のリファレンスを代入すると、その名前で呼べるようになります。`use List::Util qw(sum)` で `sum` が使えるのも、読み込まれた側が `*main::sum` に代入しているからです。

`local` と組み合わせると、ブロックを抜けたときに元の関数へ戻ります。通信する関数を偽物にするテストに使えます。こうして作った関数はコンパイル時にはまだないので、`log_info "開始";` とかっこを省くと構文エラーになります。

### 再帰する正規表現

> 入れ子のかっこや JSON のように、深さの決まっていない形を照合する。

```perl
use v5.40;

my $sql = "SELECT a, COUNT(DISTINCT(b)), ROUND(SUM(c) / 2) FROM t";
say for $sql =~ /\w+\(.*?\)/g;          # 途中で切れる
# COUNT(DISTINCT(b)
# ROUND(SUM(c)
say $& while $sql =~ /\w+ (\( (?: [^()]++ | (?1) )* \))/gx;
# COUNT(DISTINCT(b))
# ROUND(SUM(c) / 2)

my $json = qr{
    \A (?&value) \z
    (?(DEFINE)
        (?<value>  \s* (?: (?&object) | (?&array) | (?&string) | (?&number)
                         | true | false | null ) \s* )
        (?<object> \{ (?: (?&pair)  (?: , (?&pair)  )* | \s* ) \} )
        (?<array>  \[ (?: (?&value) (?: , (?&value) )* | \s* ) \] )
        (?<pair>   \s* (?&string) \s* : (?&value) )
        (?<string> " (?: [^"\\] | \\. )*+ " )
        (?<number> -? \d+ (?: \. \d+ )? )
    )
}x;
for my $text ('{"a": [1, -2.5, {"b": null}]}', '{"a": [1, 2}', "[1,]") {
    say $text =~ $json ? "OK " : "NG ", $text;
}
# OK {"a": [1, -2.5, {"b": null}]}
# NG {"a": [1, 2}
# NG [1,]
```

`(?1)` は「1 番目のかっこの中身を、ここでもう一度当てはめる」という意味です。かっこの中に自分自身を書けるので、何段の入れ子でも対応を取れます。`++` は一致した分を手放さない印で、失敗したときのやり直しを減らします。

`(?(DEFINE)…)` の中はその場では照合されず、`(?&名前)` で呼ぶ部品の置き場になります。`x` を付けると空白と改行が無視されるので、文法の一覧のように並べられます。部品として呼んだところで一致した文字は `%+` に残りません。値まで取り出すなら `JSON::PP` などの解析ライブラリを使います。

### pack と unpack でバイト列を扱う

> 画像や固定長のデータを、並び方の型紙 1 つで組み立て、読み取る。

```perl
use v5.40;
use Compress::Zlib qw(compress crc32);

sub chunk ($type, $data) {               # 長さ、種類、中身、検査用の値
    return pack "N a4 a* N", length $data, $type, $data, crc32($type . $data);
}

my ($w, $h) = (256, 64);
my $rows = "";
for my $y (0 .. $h - 1) {                # 1 行 = 0 のバイト + 赤緑青の繰り返し
    $rows .= pack "C (C3)*", 0, map { ($_, $y * 4, 160) } 0 .. $w - 1;
}
open my $out, ">:raw", "gradient.png" or die $!;
print $out "\x89PNG\r\n\x1a\n",
    chunk("IHDR", pack "N N C5", $w, $h, 8, 2, 0, 0, 0),
    chunk("IDAT", compress($rows)),
    chunk("IEND", "");
close $out;

open my $in, "<:raw", "gradient.png" or die $!;
read $in, my $head, 25;
my ($width, $height, $bits) = unpack "x16 N N C", $head;    # 先頭の 16 バイトは飛ばす
say "$width x $height, $bits bit";                          # 256 x 64, 8 bit
```

`gradient.png` は、画像ソフトで開けるグラデーションになります。型紙の `N` は上の桁から並ぶ 32 ビット整数、`C` は 1 バイト、`a4` は 4 文字の文字列、`(…)*` は残り全部への繰り返しです。`pack` は値の並びをバイト列へ、`unpack` はその逆へ変えます。`Compress::Zlib` は Perl に同梱されています。

桁の位置で項目が決まっている固定長のテキストも、同じ書き方で切り分けられます。`A` は後ろの空白を取り除きます。

```perl
use v5.40;

for my $line ("20260401A0012  1200", "20260402B0007   980") {
    my ($date, $code, $yen) = unpack "A8 A5 A*", $line;
    say "$date/$code/", $yen + 0;
}
# 20260401/A0012/1200
# 20260402/B0007/980
```

### 外から触れないオブジェクト

> `class` 構文で、`$obj->{balance} = 0` と書き換えられない部品を作る。

`my method` と `->&` は Perl 5.42 以降の書き方です。`class` 構文は、5.44 でも実験的機能の扱いです。

```perl
use v5.42;
use utf8;
use experimental "class";
binmode STDOUT, ":encoding(UTF-8)";

class Account {
    field $limit   :param //= 10_000;     # undef を渡しても既定値になる
    field $balance :reader = 0;
    field @log;

    ADJUST {                              # new のたびに、上から順に動く
        die "limit は正の数にします\n" if $limit <= 0;
    }
    my method record ($yen) { push @log, "+$yen" }
    method deposit ($yen) {
        die "1 円以上、残高は $limit 円までです\n" if $yen <= 0 || $balance + $yen > $limit;
        $balance += $yen;
        $self->&record($yen);
        return $self;
    }
    method log { return "@log" }
}

my $acc = Account->new(limit => undef);
say $acc->deposit(3000)->deposit(500)->log;                       # +3000 +500
try { $acc->{balance} = 1e9 }     catch ($e) { print $e }
# Not a HASH reference at account.pl line 26.
try { $acc->record(1) }           catch ($e) { print $e }
# Can't locate object method "record" via package "Account" at account.pl line 28.
try { Account->new(limt => 100) } catch ($e) { print $e }
# Unrecognized parameters for "Account" constructor: limt at account.pl line 30.
```

`bless` で作るオブジェクトの中身はただのハッシュなので、どこからでも読み書きでき、キーを打ち間違えても気づけません。`field` は `my` 変数と同じく、`class` のブロックの中からしか見えません。`:isa` で継承した子クラスも同じで、親の値は `:reader` のメソッドから読みます。

`my method` で作ったメソッドは名前で探せないので、`->&` で直接呼びます。`use v5.42` を書いたファイルでは、`use utf8` なしに日本語を書くとエラーになります。

## 小さな実装例

### 置換式を渡せる一括リネーム

> 引数の文字列を Perl のコードとして動かし、ファイル名を好きな規則で変える。

ファイル名を `$_` に入れて、引数で渡した式を実行し、変わった名前へ付け替えるコマンドです。`rn.pl` として保存します。

```perl
use v5.40;
use Getopt::Long qw(:config bundling);
use Pod::Usage;

GetOptions("n" => \my $dry, "h" => \my $help) or pod2usage(2);
pod2usage(-verbose => 1) if $help;
my $expr = shift // pod2usage(2);
my $code = eval "no strict 'vars'; sub { $expr }" or die "式の誤り: $@";

my (@plan, %taken);
for my $old (@ARGV) {
    local $_ = $old;
    $code->();                               # 式が $_ を書き換える
    die "名前が重なります: $_\n" if $taken{$_}++;
    next if $_ eq $old;
    die "すでにあります: $_\n" if -e;
    push @plan, [$old, $_];
}
for my $job (@plan) {                        # 全部調べ終えてから付け替える
    my ($old, $new) = @$job;
    say "$old -> $new";
    rename $old, $new or die "$old: $!\n" unless $dry;
}

__END__

=encoding utf8

=head1 SYNOPSIS

    perl rn.pl [-n] '式' ファイル...

=head1 OPTIONS

    -n  変えずに、予定だけを表示する
```

```sh
perl rn.pl -n 's/IMG_(\d+)/sprintf "trip-%03d", $1/e; $_ = lc' *.JPG   # 予定を見る
# IMG_103.JPG -> trip-103.jpg
# IMG_12.JPG -> trip-012.jpg
# IMG_7.JPG -> trip-007.jpg

perl rn.pl 's/\d+/1/' *.JPG
# 名前が重なります: IMG_1.JPG

perl rn.pl '$_ = sprintf "%02d.jpg", ++$i' *.JPG                       # 連番にする
# IMG_103.JPG -> 01.jpg
# IMG_12.JPG -> 02.jpg
# IMG_7.JPG -> 03.jpg
```

`eval` に文字列を渡すと、その場でコンパイルされます。利用者は `s///e` も `sprintf` も連番も使えて、こちらは専用の記法を考えずに済みます。その代わり何でも実行できるので、自分で打つコマンドだけに使い、外から来た文字列は渡しません。

`__END__` の下は POD という説明書の書式です。`Pod::Usage` がここを読んで `-h` の表示を作り、`perldoc rn.pl` でも同じ説明を読めます。

### 似たエラーをまとめて数える

> 圧縮したログも混ぜて読み、番号や IP だけが違う行を 1 種類にまとめる。

ログのエラー行から値の部分を印に置き換え、同じ形になったものの件数と、最初と最後の時刻を表示します。`digest.pl` として保存します。

```perl
use v5.40;

my @mask = (                              # 上から順に、値の部分を印に変える
    [qr/\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/ => "<uuid>"],
    [qr/\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b/            => "<ip>"],
    [qr/"[^"]*"/                                         => "<文字列>"],
    [qr/\b\d+(?:\.\d+)?/                                 => "<数>"],
);

my %seen;
for my $path (@ARGV) {
    my ($mode, @from) = $path =~ /\.gz$/ ? ("-|", "gzip", "-dc", $path) : ("<", $path);
    open my $in, $mode, @from or die "$path: $!";
    while (<$in>) {
        my ($time, $message) = /^(\S+ \S+) (?:ERROR|FATAL) (.+)/ or next;
        for my $rule (@mask) { $message =~ s/$rule->[0]/$rule->[1]/g }
        my $entry = $seen{$message} //= { first => $time, last => $time };
        $entry->{count}++;
        $entry->{first} = $time if $time lt $entry->{first};   # ファイルを渡す順は問わない
        $entry->{last}  = $time if $time gt $entry->{last};
    }
    close $in or die "$path を最後まで読めません\n";
}

for my $message (sort { $seen{$b}{count} <=> $seen{$a}{count} } keys %seen) {
    printf "%4d  %s 〜 %s\n", $seen{$message}->@{qw(count first last)};
    say "      $message";
}
```

`app.log.1.gz`（圧縮された前日分）と `app.log` に、次の 6 行が分かれて入っているとします。

```text
2026-04-01 23:58:10 ERROR user 3812 not found
2026-04-01 23:59:02 ERROR connect to 10.0.3.7:5432 timed out after 3.02s
2026-04-02 00:00:41 ERROR connect to 10.0.3.9:5432 timed out after 3.11s
2026-04-02 00:02:15 ERROR user 77 not found
2026-04-02 00:02:59 ERROR connect to 10.0.3.7:5432 timed out after 3.00s
2026-04-02 00:04:20 FATAL job 6f1c2a0e-91b4-4c5d-8a77-0c9d1e2f3a4b: bad config "db.yml"
```

```sh
perl digest.pl app.log.1.gz app.log
```

```text
   3  2026-04-01 23:59:02 〜 2026-04-02 00:02:59
      connect to <ip> timed out after <数>s
   2  2026-04-01 23:58:10 〜 2026-04-02 00:02:15
      user <数> not found
   1  2026-04-02 00:04:20 〜 2026-04-02 00:04:20
      job <uuid>: bad config <文字列>
```

`open` のモードに `-|` を渡すと、外部コマンドの出力を普通のファイルのように読めます。コマンドと引数を分けて渡せばシェルを通らないので、ファイル名に空白や `;` があっても安全です。解凍に失敗したことは、`close` の戻り値で分かります。

正規表現は `qr//` で値にできるので、規則を配列に並べておき、行を足すだけで増やせます。印に変える順番には意味があります。`<数>` を先に置くと、UUID は間の英字が残り、ジョブごとに別のエラーとして数えられます。

### 手分けして重複ファイルを探す

> 自分を 4 つに複製し、重い計算を CPU の別々のコアで同時に進める。

フォルダーの中から、中身が同じファイルの組を見つけるプログラムです。標準モジュールだけで動きます。`dups.pl` として保存します（Linux と macOS 用）。

```perl
use v5.40;
use Digest::SHA;
use File::Find;

my ($dir, $workers) = (shift // ".", shift // 4);

my %by_size;                                     # 同じ大きさのファイルだけを候補にする
my $sort_out = sub { push $by_size{-s _ || 0}->@*, $_ if !-l && -f };   # 空も含め、リンクは除く
find({ no_chdir => 1, wanted => $sort_out }, $dir);
my @files = map { @$_ } grep { @$_ > 1 } values %by_size;

my @pipes;
for my $me (0 .. $workers - 1) {
    my $pid = open(my $pipe, "-|") // die "fork: $!";    # 複製を作り、その出力を読む
    if ($pid == 0) {                                     # ここは子プロセス
        for my $i (grep { $_ % $workers == $me } keys @files) {
            my $sha = Digest::SHA->new(256)->addfile($files[$i], "b")->hexdigest;
            print "$sha $files[$i]\0";                  # ファイル名に現れない \0 で区切る
        }
        exit;
    }
    push @pipes, $pipe;
}

my %same;
local $/ = "\0";                                 # 読む側も \0 までを 1 件にする
for my $pipe (@pipes) {
    while (my $record = <$pipe>) {
        chomp $record;                           # $/ と同じ文字を取り除く
        my ($sha, $path) = split / /, $record, 2;
        push $same{$sha}->@*, $path;
    }
}
say join "\n  ", sort @$_ for grep { @$_ > 1 } values %same;
```

```sh
perl dups.pl pics
```

```text
pics/a.jpg
  pics/old/a copy.jpg
pics/c.txt
  pics/old/c.txt
```

（組の順番は、実行のたびに変わります。）

`open` の `-|` にコマンドを書かないと、`fork` で自分自身が複製され、子の標準出力が親の `$pipe` につながります。子は `@files` を含むメモリーを写しとして持っているので、仕事の内容を渡す必要はなく、番号で分け合えます。結果はパイプで受け取ります。変数は共有されず、子が `%same` に書いても親からは見えません。

`-s _` の `_` は、直前に調べたファイルの情報を使い回す印です。`-f` と `-s` で 2 回問い合わせずに済みます。`-s` は空のファイルだと偽の値を返すので、`|| 0` で受けます。

## ライブラリと組み合わせる

### Mojolicious::Lite の Web アプリ

> URL の処理と HTML のひな形を 1 つのファイルに書き、コマンドで結果を確かめる。

```sh
cpanm Mojolicious
```

```perl
use v5.40;
use Mojolicious::Lite -signatures;

my @notes = ("牛乳を買う");

get "/" => sub ($c) { $c->render("index", notes => \@notes) };

post "/notes" => sub ($c) {
    my $v = $c->validation;
    $v->required("text", "trim")->size(1, 40);     # 前後の空白を除いて 1〜40 文字
    return $c->render(text => "1〜40 文字で書きます", status => 400) if $v->has_error;
    push @notes, $v->param("text");
    $c->redirect_to("/");
};

get "/api/notes" => sub ($c) { $c->render(json => \@notes) };

app->start;
__DATA__

@@ index.html.ep
<!doctype html>
<title>メモ</title>
<ul>
% for my $note (@$notes) {
  <li><%= $note %></li>
% }
</ul>
%= form_for "/notes" => (method => "post") => begin
  %= text_field "text"
  %= submit_button "追加"
% end
```

```sh
perl app.pl get / "li" text                       # 牛乳を買う（CSS セレクターで抜き出す）
perl app.pl get /api/notes /0                     # 牛乳を買う（JSON の 0 番目）
perl app.pl daemon -l http://127.0.0.1:3000       # サーバーとして動かす
curl -d "text=<b>x</b>" localhost:3000/notes      # / には &lt;b&gt;x&lt;/b&gt; と出る
```

Perl だけで書く昔ながらの CGI では、`Content-Type` のヘッダーも HTML も `print` で出し、値のエスケープも自分で書きました。Mojolicious では、`__DATA__` の `@@ 名前` に置いたひな形へ値を渡します。行頭の `%` の後ろは Perl のコード、`<%= %>` は値の埋め込みで、`<` や `&` は自動で置き換えられます。`<%== %>` と `=` を 2 つ書くと置き換えないので、外から来た値には使いません。

このフォームには、別のサイトからの送信（CSRF）を断る仕組みがありません。公開するアプリでは、フォームに `%= csrf_field` を足し、受け取る側で `$v->csrf_protect` を呼びます。

`get` コマンドを使うと、サーバーを別に起動しなくてもアプリへリクエストを送り、結果の一部を取り出せます。開発中は、保存のたびに再起動する `morbo app.pl` を使えます。

### DBI で SQLite を読み書きする

> SQL の結果を、Perl の配列とハッシュのまま受け取る。

```sh
cpanm DBI DBD::SQLite
```

```perl
use v5.40;
use DBI;

my $db = DBI->connect("dbi:SQLite:dbname=:memory:", "", "",
    { RaiseError => 1, PrintError => 0 });         # 失敗したら例外にする
$db->do("CREATE TABLE sales (item TEXT, yen INTEGER CHECK (yen > 0))");

my $insert = $db->prepare("INSERT INTO sales VALUES (?, ?)");
$insert->execute(@$_) for ["apple", 120], ["pear", 300], ["apple", 180];

my $rows = $db->selectall_arrayref(                # 1 行を 1 つのハッシュにする
    "SELECT * FROM sales WHERE item = ? ORDER BY yen", { Slice => {} }, "apple");
say "$_->{item} $_->{yen}" for @$rows;             # apple 120 / apple 180

my %total = map { @$_ }
    $db->selectall_array("SELECT item, SUM(yen) FROM sales GROUP BY item");
say $total{apple};                                 # 300

try {
    $db->begin_work;
    $insert->execute("melon", 900);
    $insert->execute("grape", -5);
    $db->commit;
}
catch ($e) {
    $db->rollback;                                 # melon も取り消される
    print $e;
}
# DBD::SQLite::st execute failed: CHECK constraint failed: yen > 0 at sales.pl line 22.
say scalar $db->selectrow_array("SELECT COUNT(*) FROM sales");   # 3
```

DBI は、どのデータベースにも同じメソッドで話しかけるための窓口です。接続文字列と DBD（データベースごとの部品）を替えれば、[PostgreSQL](/entries/postgresql/) でも同じ形で書けます。値は `?` に渡し、SQL の文字列には埋め込みません。`RaiseError` を指定しないと、失敗しても処理が先へ進みます。

DBD::SQLite は、`?` の値を数値でも文字列として [SQLite](/entries/sqlite/) へ渡します。列との比較では列の型に合わせて直されますが、計算した値との比較では直されません。

```perl
use v5.40;
use DBI;

my $db = DBI->connect("dbi:SQLite:dbname=:memory:", "", "", { RaiseError => 1 });
say $db->selectrow_array("SELECT 100 + 200 >= ?", undef, 50);                    # 0
say $db->selectrow_array("SELECT 100 + 200 >= CAST(? AS INTEGER)", undef, 50);   # 1
```

`HAVING SUM(yen) >= ?` が 1 件も返さないときは、これが原因です。

### Moo で属性とロールを書く

> 型の検査、遅延初期化、処理の前後への割り込みを、宣言で足す。

```sh
cpanm Moo Types::Standard
```

```perl
use v5.40;

package Role::Timed {
    use Moo::Role;
    use Time::HiRes qw(time);
    requires "run";                                # run を持つクラスにだけ混ぜられる
    around run => sub ($orig, $self, @args) {
        my $start  = time;
        my $result = $self->$orig(@args);
        printf "%s: %.1f 秒\n", $self->name, time - $start;
        return $result;
    };
}

package Job {
    use Moo;
    use Types::Standard qw(Str ArrayRef);

    has name  => (is => "ro", isa => Str, required => 1);
    has steps => (is => "lazy", isa => ArrayRef[Str]);    # 初めて読むときに作る
    sub _build_steps ($self) { say "手順を読む"; return ["lint", "test"] }

    sub run ($self, $wait) { sleep $wait; return join "+", $self->steps->@* }
    with "Role::Timed";
}

say Job->new(name => "ci")->run(1);
# 手順を読む
# ci: 1.0 秒
# lint+test
try { Job->new }                 catch ($e) { print $e }
# Missing required arguments: name at job.pl line 31.
try { Job->new(name => ["ci"]) } catch ($e) { print $e }
# Reference ["ci"] did not pass type constraint "Str" …（以下、Str の説明が続く）
```

`bless` で書くと、必須の引数の確認、読み取り用のメソッド、値の検査を、クラスごとに自分で書くことになります。Moo の `has` は、その 3 つを 1 行の宣言から作ります。`has` も `with` も構文ではなく、`use Moo` が取り込んだ普通の関数です。

ロールは、継承せずに機能を混ぜる仕組みです。`around` は元のメソッドを `$orig` で受け取り、前後に処理を足します。組み込みの `class` 構文には、5.44 の時点でロールも型の検査もありません。そのどちらかが要るなら Moo を使います。属性の情報を実行時に調べたいときは、同じ書き方で機能の多い Moose を使います。

### Test2 で入れ子のデータを比べる

> 深い入れ子のどこが違うのかを、場所と値の表で示す。

Test2::V0 は Perl 5.40 から同梱されています。それより前の版では `cpanm Test2::V0` で入れます。`lib/Cart.pm` と `t/cart.t` を作ります。

```perl
# lib/Cart.pm
package Cart;
use v5.40;
use utf8;
use List::Util qw(sum0);

sub summary (@items) {
    my %count;
    for my $item (@items) {
        $item->{yen} or die "単価がありません: $item->{name}\n";
        $count{ $item->{name} }++;
    }
    return { count => \%count, total => sum0(map { $_->{yen} } @items) };
}
```

```perl
# t/cart.t
use v5.40;
use Test2::V0;
use Cart;

my @items = ({ name => "本", yen => 1000 }, { name => "ペン", yen => 200 });

is Cart::summary(@items), { count => { "本" => 1, "ペン" => 1 }, total => 1300 }, "全体";
is Cart::summary(@items), hash { field total => 1200; etc }, "合計だけを見る";
like dies { Cart::summary({ name => "紙" }) }, qr/単価がありません: 紙/, "単価がない";

done_testing;
```

```sh
prove -l        # t/ の .t を全部動かす。-l は lib/ を探す場所に足す
```

1 つ目のテストの期待値をわざと 1300 にしているので、ここだけが失敗します。

```text
# Failed test '全体'
# at t/cart.t line 8.
# +---------+------+----+-------+
# | PATH    | GOT  | OP | CHECK |
# +---------+------+----+-------+
# | {total} | 1200 | eq | 1300  |
# +---------+------+----+-------+
```

昔からある Test::More では、値には `is`、入れ子には `is_deeply` と使い分けます。Test2::V0 の `is` は、入れ子の中までたどって比べます。順番や余分なキーをどう扱うかは、`hash { … }`、`bag { … }`、`etc` で書きます。

テストの正体は、`ok 1 - 合計だけを見る` のような行を出力するプログラムです。この書式（TAP）さえ守れば、`prove` はほかの言語で書いたテストもまとめて動かせます。`use Test2::V0` は `use utf8` も有効にするので、`Cart.pm` の側で `use utf8` を忘れると、見た目が同じ「単価がありません」でも一致しません。
