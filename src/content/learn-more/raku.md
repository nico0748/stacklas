---
can:
  - { text: 利用者が打った検索式を解析して、データの絞り込みに使える, see: 検索式を絞り込みの関数に変える }
  - { text: 「980円 + 1500円」のように、扱う分野の記法をそのまま計算式にできる, see: 自分の演算子と単位を作る }
  - { text: ファイルの変更、外部コマンドの終了、Ctrl-C を 1 つの場所で待てる, see: 保存のたびにコマンドを動かし直す }
  - { text: C のライブラリを、つなぎのコードもコンパイルもなしに呼べる, see: NativeCall で C の関数を呼ぶ }
  - { text: 関数の引数の宣言が、そのまま URL と入力の検査になる API を作れる, see: Cro で HTTP の API を作る }
checked: Rakudo 2026.11（Linux）で実行。zlib 1.3、Cro::HTTP 0.8.13、OO::Monitors 1.1.7。Cro は GitHub のソースから入れて確認し、zef install Cro::HTTP は動かしていない
---

## この言語ならではの書き方

### 自分の演算子と単位を作る

> `980円 + 1500円` のように、単位や記号の付いた式を書けるようにする。

```raku
class Money {
    has Int $.yen;
    method gist { $!yen.flip.comb(3).join(",").flip ~ " 円" }   # say での表示
}
sub postfix:<円>(Int $n) { Money.new(yen => $n) }
multi infix:<+>(Money $a, Money $b) { Money.new(yen => $a.yen + $b.yen) }
multi infix:<*>(Money $a, Real $n)  { Money.new(yen => ($a.yen * $n).round) }

say 980円 + 1500円 * 1.1;          # 2,630 円
my @prices = 1200円, 300円, 98000円;
say [+] @prices;                   # 99,500 円
say @prices »*» 0.9;               # [1,080 円 270 円 88,200 円]

sub infix:<±>($value, $error) is tighter(&infix:<..>) {
    $value - $error .. $value + $error
}
say 9.7 ~~ 10 ± 0.5;               # True
```

Raku の演算子は、`infix:<+>`（値の間）、`postfix:<円>`（値の後ろ）のような名前を持つ関数です。同じ名前の関数を足せば、新しい記号も、既にある記号の新しい型への対応も書けます。`+` を 1 つ定義しただけで `[+]` や `»+«` まで動くのは、これらのメタ演算子が元の演算子を呼んで組み立てられるからです。

優先順位は `is tighter`（より強い）、`is looser`、`is equiv` で、ほかの演算子と比べて決めます。定義はそれを書いたブロックの中だけで有効です。組み込みの `Int` 同士の `+` のような、誰もが意味を知っている組み合わせは変えずに、自分の型の分だけを足します。

### 見た目の 1 文字で数える文字列

> 濁点や絵文字がいくつの符号でできていても、画面で見える 1 文字として扱う。

```raku
my $family = "\c[MAN, ZERO WIDTH JOINER, WOMAN, ZERO WIDTH JOINER, GIRL]";
say $family.chars;                 # 1（家族の絵文字。見た目の文字数）
say $family.codes;                 # 5（Unicode の符号の数）
say $family.encode.bytes;          # 18（UTF-8 のバイト数）

my $typed = "か\c[COMBINING KATAKANA-HIRAGANA VOICED SOUND MARK]";   # 「か」+ 濁点
say $typed.chars, " ", $typed eq "が";                 # 1 True
say "ｶﾞ①".NFKC.Str;                                    # ガ1（全角と半角をそろえる）
say "東京 Tokyo トウキョウ".comb(/<:Script<Katakana>>+/);   # (トウキョウ)

say ½ + ¼;                         # 0.75
say 2³, " ", 5 ≥ 3;                # 8 True
say "①⑤½".comb.map(*.unival);      # (1 5 0.5)
```

文字列は読み込んだときに NFG という形に整えられ、`chars`、`substr`、`flip`、`eq` はどれも見た目の 1 文字を単位に働きます。macOS のファイル名のように濁点が分かれた文字列も、そのまま比べられます。JavaScript では、同じ家族の絵文字の `length` は 8 です。

整えたときに元の符号の並びは失われます。書き込むときは、1 つの符号にまとめた形（NFC）になります。1 バイトも変えずに写したいデータは、文字列ではなく `slurp(:bin)` で読みます。`½` や `³` のような数字の文字はプログラムの中でも使え、`>=` は `≥` とも書けます。

### 条件付きの型と、分解して受ける引数

> 「1〜65535 の整数」に名前を付け、入れ子のデータは引数の宣言で取り出す。

```raku
subset Port of Int where 1..65535;
sub url(Str $host, Port $port) { "http://$host:$port" }
say url("localhost", 8080);                            # http://localhost:8080
say try { url("localhost", 70000) } // $!.message;
# Constraint type check failed in binding to parameter '$port';
# expected Port but got Int (70000)

multi show(% (:$type! where "push", :$branch!, :@commits!, *%)) {
    "$branch に {@commits.elems} 件"
}
multi show(% (:$type! where "issue", :$title!, :%user! (:$name!, *%), *%)) {
    "{$name}さん: $title"
}
multi show(%event) { "不明: %event<type>" }

my @events =
    { type => "push",  branch => "main", commits => ["a1", "b2"] },
    { type => "issue", title => "検索が遅い", user => { name => "Ann", id => 7 } },
    { type => "star" };
say show($_) for @events;
# main に 2 件
# Annさん: 検索が遅い
# 不明: star
```

`subset` は、既にある型に条件を付けた新しい型を作ります。変数、引数、属性、戻り値のどこにでも書けて、代入や呼び出しのたびに条件が調べられます。1 か所でしか使わない条件なら、`Int $n where 1..9` と引数に直接書きます。

`%` の後ろのかっこは、渡されたハッシュの中身を受ける 2 段目の引数リストです。`:$branch!` は `branch` というキーの値を取り出し、なければこの候補は選ばれません。`multi` と組み合わせると、データの形で処理を分ける `if` の連なりが要らなくなります。`*%` は残りのキーを受け流す印です。これを忘れると、知らないキーが 1 つ増えただけで、最後の `show(%event)` に回ります。

### ブロックの節目で動く phaser

> 後片付けや、最初と最後の 1 回だけの処理を、使う場所のすぐ隣に書く。

```raku
sub save($name) {
    ENTER say "[$name] 接続";
    LEAVE say "[$name] 切断";             # 例外で抜けても動く
    KEEP  say "[$name] 確定";             # 値を返して終わったとき
    UNDO  say "[$name] 取り消し";         # 例外か、未定義の値で終わったとき
    die "容量が足りません" if $name eq "video";
    "$name を保存";
}
say save("memo");
# [memo] 接続
# [memo] 確定
# [memo] 切断
# memo を保存
say try { save("video") } // $!.message;
# [video] 接続
# [video] 取り消し
# [video] 切断
# 容量が足りません

for <lint test deploy> {
    FIRST print "工程: ";                 # 最初の 1 回の前
    print $_;
    NEXT  print " → ";                    # 1 回終わるたび
    LAST  say "完了";                     # 最後の 1 回のあと
}
# 工程: lint → test → deploy → 完了
```

大文字の名前は phaser（フェイザー）といい、書いた位置ではなく、ブロックの決まった時点で動きます。`open` の次の行に `LEAVE $file.close;` と書けるので、関数の最後まで目で追わなくても、閉じ忘れがないと分かります。`try` と後片付けの入れ子も増えません。

`KEEP` と `UNDO` は、データベースの確定と取り消しのように、成否で分かれる処理に使います。戻り値が `Nil` のような未定義の値だと、例外が起きていなくても `UNDO` が動きます。`False` や `0` は定義された値なので `KEEP` です。

## 一歩進んだ記法

### 文法に一致した部分を値に変える

> `1h30m` のような独自の書式を読み、計算に使える値にして返す。

```raku
grammar Duration {
    token TOP    { <part>+ }
    token part   { <number> <unit> }
    token number { \d+ [ "." \d+ ]? }
    proto token unit {*}                   # unit の候補を、下に 1 つずつ並べる
    token unit:sym<h> { <sym> }
    token unit:sym<m> { <sym> }
    token unit:sym<s> { <sym> }
}

class ToSeconds {                          # 同じ名前のメソッドが、一致するたびに呼ばれる
    method TOP($/)         { make $<part>».made.sum }
    method part($/)        { make $<number> * $<unit>.made }
    method unit:sym<h>($/) { make 3600 }
    method unit:sym<m>($/) { make 60 }
    method unit:sym<s>($/) { make 1 }
}

for "1h30m", "1.5h", "45s", "1h 30m" -> $text {
    with Duration.parse($text, actions => ToSeconds) { say "$text → {.made} 秒" }
    else { say "$text → 読めない" }
}
# 1h30m → 5400 秒
# 1.5h → 5400 秒
# 45s → 45 秒
# 1h 30m → 読めない
```

グラマーは「どんな形か」だけを書き、一致した部分を何に変えるかは、`actions` に渡すクラスに分けて書きます。部品が一致すると同じ名前のメソッドが呼ばれ、`make` で値を結び付け、上の部品が `.made` で受け取ります。同じグラマーに別のクラスを渡せば、秒数への変換にも、書式を整える処理にも使えます。

`proto token` は候補の集まりです。グラマーを継承して `token unit:sym<d> { <sym> }` を足せば、元のコードを変えずに日の単位が増えます。

`token` の中に書いた空白は見た目のためだけのもので、入力の空白には一致しません。最後の例も読むには、`TOP` を `<part>+ % \s*`（空白で区切った 1 個以上の並び）にします。空白を自動で読み飛ばす `rule` という書き方もありますが、単語の間には空白を求めるので、`rule part` にすると `1h` が読めなくなります。

### react で出来事の流れを受ける

> 入力、時計、時間切れのように、いつ来るか分からないものを 1 か所で待つ。

```raku
my $keys = Supplier.new;
sub type-keys {
    for <r ra rak raku> { $keys.emit($_); sleep 0.05 }
    sleep 0.4;
    $keys.emit("raku web");
}

react {
    whenever $keys.Supply.stable(0.2) { say "検索: $_" }      # 0.2 秒止まったら
    whenever Supply.interval(0.5)     { say "経過 {$_ * 0.5} 秒" }
    whenever Promise.in(1.2)          { say "時間切れ"; done }
    start type-keys;                                        # 別スレッドで流し始める
}
# 経過 0 秒
# 検索: raku
# 経過 0.5 秒
# 検索: raku web
# 経過 1 秒
# 時間切れ
```

`Supply` は、値が時間をおいて届く流れです。配列と同じように `map` や `grep` をつなげられ、`stable` や `throttle` のような時間に関わるメソッドもあります。検索欄で 1 文字ごとに通信しないための待ち合わせも、`.stable(0.2)` の 1 語で済みます。

`whenever` は `react` の中で流れを購読し、値が届くたびに動きます。値がどのスレッドから来ても、1 つの `react` の中で `whenever` が同時に動くことはないので、中で使う変数にロックは要りません。`done` ですべての購読が終わります。

`Supplier` から流した値は、その時点の購読者にしか届きません。`start type-keys;` を `react` の外の、もっと早い場所に移すと、最初の数文字が消えることがあります。先に流れた分も取っておくには `Supplier::Preserving` を使います。結果を 1 つ待つだけなら `Promise` と `await` で足ります。

### 自作の trait で関数を包む

> `sub build is timed { … }` のような印を作り、関数の外側に処理を足す。

```raku
multi trait_mod:<is>(Routine $r, :$timed!) {
    $r.wrap: -> | {                        # | は、どんな引数の並びも受ける印
        my $start = now;
        LEAVE say "{$r.name}: {(now - $start).fmt('%.1f')} 秒";
        callsame;                          # 元の関数を、同じ引数で呼ぶ
    }
}

sub build(Str $name, :$release) is timed {
    sleep $release ?? 0.3 !! 0.1;
    "$name のビルド完了";
}
say build("web");
# build: 0.1 秒
# web のビルド完了
say build("web", :release);
# build: 0.3 秒
# web のビルド完了
```

`is export` や `is rw` の `is` も、`trait_mod:<is>` という名前の関数です。名前付き引数 `:$timed!` を必須にした候補を足すと、`is timed` という印が増えます。`is retry(3)` のように値を付けた印では、その値が引数に入ります。

この関数は、`sub build` がコンパイルされるときに 1 度だけ動きます。そこで `wrap` を呼び、元の関数を包む処理を登録しています。印の名前を `is tmied` と打ち間違えると、実行する前に `Can't use unknown trait 'is' -> 'tmied' in sub declaration.` で止まります。

1 つの関数を実行中に一時的に包むだけなら、trait は作らず `my $w = &build.wrap(…)` と書き、`$w.restore` で戻します。

## 小さな実装例

### 検索式を絞り込みの関数に変える

> `and`、`or`、`not`、かっこの使える検索欄を、解析ライブラリなしで作る。

引数の検索式に合う道具の名前を表示するプログラムです。`search.raku` として保存します。

```raku
grammar Query {
    rule  TOP   { <any> }
    rule  any   { <all>+ % "or" }                  # or で区切った 1 個以上の並び
    rule  all   { <term>+ % "and" }
    proto rule term {*}
    rule  term:sym<not>   { "not" <term> }
    rule  term:sym<group> { "(" ~ ")" <any> }      # かっこで囲まれた any
    rule  term:sym<test>  { <field> <op> <value> }
    token field { \w+ }
    token op    { "=" | "~" | "<" | ">" | "<=" | ">=" }
    token value { \w+ }
}

class ToFilter {
    my %op = "=" => &[eq], "<" => &[<], ">" => &[>], "<=" => &[<=], ">=" => &[>=],
             "~" => -> $a, $b { $a.contains($b) };
    method TOP($/)             { make $<any>.made }
    method any($/)             { make any($<all>».made) }
    method all($/)             { make all($<term>».made) }
    method term:sym<not>($/)   { my $f = $<term>.made; make -> %row { not $f(%row) } }
    method term:sym<group>($/) { make $<any>.made }
    method term:sym<test>($/)  {
        my (&op, $field, $value) = %op{$<op>}, ~$<field>, ~$<value>;
        make -> %row { op(%row{$field}, $value) };
    }
}

my @tools =
    { name => "raku",  kind => "lang", stars => 1700 },
    { name => "perl",  kind => "lang", stars => 2100 },
    { name => "nginx", kind => "web",  stars => 27000 };

sub MAIN($query) {
    my $match = Query.parse($query, actions => ToFilter) or die "読めない式: $query";
    for @tools -> %tool { say %tool<name> if $match.made.(%tool) }
}
```

```sh
raku search.raku 'kind = lang and stars > 2000'       # perl
raku search.raku 'not (kind = lang) or name ~ er'     # perl と nginx
raku search.raku 'stars >'                            # 読めない式: stars >
```

`any`（or の並び）が `all`（and の並び）を含み、`all` が `term` を含む、という入れ子が優先順位になります。`not` やかっこの中で自分自身に戻れるので、何段でも入れ子にできます。`|` は書いた順ではなく、いちばん長く一致する候補を選びます。`"<"` を `"<="` より先に書いても、`<=` は正しく読めます。

条件 1 つを関数 1 つに変え、`any(関数の並び)` でまとめるところも Raku らしい部分です。複数の値を 1 つに見せるジャンクションには関数も入り、呼び出すとすべての関数が呼ばれて、`if` がその結果を「どれかが真か」で判定します。`&[eq]` は、演算子 `eq` を関数として取り出す書き方です。

### 保存のたびにコマンドを動かし直す

> ファイルの監視、外部コマンド、Ctrl-C を、同じ `whenever` の書き方で並べる。

フォルダーの中のファイルが保存されるたびに、引数のコマンドを実行し直すプログラムです。前回の実行が続いていれば止めます。`watch.raku` として保存します。

```raku
sub MAIN(*@command where *.elems, IO() :$dir = ".", Str :$ext = "raku") {
    react {
        my $current;
        sub run-it {
            .kill with $current;                       # 前回がまだ動いていれば止める
            say "--- @command[]";
            my $process = $current = Proc::Async.new(@command);
            whenever $process.start -> $done {         # コマンドが終わったとき
                if $process === $current {             # 途中で止めた分は表示しない
                    say $done.exitcode == 0 ?? "OK" !! "NG（{$done.exitcode}）";
                    $current = Nil;
                }
            }
        }
        run-it;
        whenever $dir.watch.grep(*.path.ends-with(".$ext")).stable(0.3) { run-it }
        whenever signal(SIGINT) { say "終了"; done }   # Ctrl-C
    }
}
```

`lib` の中の `.rakumod` を見張り、`t/app.rakutest` を動かし直します。途中で 1 度、テストが失敗する書き換えをして保存しました（`---` と `OK` の間に出るテスト自身の出力は省いています）。

```sh
raku watch.raku --dir=lib --ext=rakumod raku -Ilib t/app.rakutest
```

```text
--- raku -Ilib t/app.rakutest
OK
--- raku -Ilib t/app.rakutest
NG（1）
終了
```

`$dir.watch` は変更の `Supply`、`$process.start` は終了を知らせる `Promise`、`signal` は割り込みの `Supply` を返します。種類は違っても `whenever` で同じように受けられ、動いている途中で `whenever` を増やすこともできます。1 回の保存で通知が何度も届くので、`stable(0.3)` で落ち着くのを待ってから動かします。

引数の `IO()` は、「受け取った文字列をファイルのパスに変換する」という型の書き方です。Linux の `watch` が見張るのは指定したフォルダーの直下だけで、その下のフォルダーは含みません。

## ライブラリと組み合わせる

### NativeCall で C の関数を呼ぶ

> 引数の型を書くだけで、OS や C のライブラリにある関数を Raku から使う。

NativeCall は Rakudo に同梱されています。zlib の CRC32（データの破損を調べる値）と、C 標準ライブラリの並べ替えを呼びます。

```raku
use NativeCall;

sub strerror(int32 --> Str) is native { * }              # 名前だけなら C 標準ライブラリ
say strerror(2);                                         # No such file or directory

sub crc32(ulong, Blob, uint32 --> ulong) is native("z", v1) { * }     # libz.so.1
my $data = "Hello".encode;
say crc32(0, $data, $data.bytes).base(16);               # F7D18982

sub qsort(CArray[int32], size_t, size_t,
          &compare (Pointer[int32], Pointer[int32] --> int32)) is native { * }
my $nums = CArray[int32].new(5, 1, 4);
qsort($nums, 3, 4, -> $a, $b { $b.deref <=> $a.deref }); # C が Raku の関数を呼び返す
say $nums.list;                                          # (5 4 1)
```

`is native` を付けた関数は本体を `{ * }` とだけ書き、同じ名前の C の関数につながります。`int32` や `size_t` は C の型に合わせた大きさの整数です。文字列、バイト列、関数の受け渡しは、宣言を見て NativeCall が変換します。C で書いたつなぎのコードを用意したり、コンパイルしたりする手順はありません。

`is native("z", v1)` は、Linux なら `libz.so.1`、macOS なら `libz.1.dylib` のように、OS に合わせた名前でライブラリを探します。版の `v1` を省くと `libz.so` を探し、開発用のパッケージが入っていない環境では見つからないことがあります。

C の側には型の情報がないので、宣言が実物と違っていても検査されません。間違った値が返るか、プロセスごと落ちるので、引数の型はヘッダーファイルと見比べて書きます。

### Cro で HTTP の API を作る

> `Celsius :$temp!` と引数を宣言すると、範囲外の値は 400 で断られる。

```sh
zef install Cro::HTTP
```

```raku
use Cro::HTTP::Router;
use Cro::HTTP::Server;
use OO::Monitors;                        # Cro と一緒に入る

subset Celsius of Real where -50 .. 60;

monitor Readings {                       # 同時に 1 つのスレッドしか入れない class
    has %!temps;
    method add($room, $temp)    { %!temps{$room}.push: $temp }
    method latest($room, $last) { (%!temps{$room} // ()).tail($last).eager }
}
my $readings = Readings.new;

my $application = route {
    get -> "rooms", Str $room, Int :$last = 5 {              # /rooms/lab?last=2
        my @temps = $readings.latest($room, $last);
        @temps ?? content("application/json", { :@temps }) !! not-found;
    }
    post -> "rooms", Str $room {
        request-body -> (Celsius :$temp!, *%) {
            $readings.add($room, $temp);
            created "/rooms/$room";
        }
    }
}

my $server = Cro::HTTP::Server.new(:host<127.0.0.1>, :port(3000), :$application);
$server.start;
react whenever signal(SIGINT) { $server.stop; done }
```

```sh
post() {
  curl -s -w '%{http_code}\n' -H 'Content-Type: application/json' -d "$1" localhost:3000/rooms/lab
}
post '{"temp": 21.5}'                      # 201
post '{"temp": 22}'                        # 201
post '{"temp": 900}'                       # 400（範囲外）
post '{"tmp": 20}'                         # 400（temp がない）
curl "localhost:3000/rooms/lab?last=1"     # {"temps":[22]}
```

多くのフレームワークは `"/rooms/:room"` のような文字列で URL を書きます。Cro では関数の引数リストそのものが URL の形で、文字列はそのままの区切り、`Str $room` は変わる部分、名前付き引数 `:$last` は `?last=` の値です。Cro は実行時にこの引数リストを調べて、振り分けの規則を組み立てます。本文の検査も `subset` と必須の引数で済み、合わなければ `request-body` の中は動きません。

リクエストは複数のスレッドで同時に処理されます。共有するデータを普通の `class` のハッシュに置くと、同時の書き込みで壊れることがあるので、`monitor` で守ります。`monitor` は言語の機能ではなく、`class` と並ぶ新しい宣言を足すモジュール OO::Monitors のものです。
