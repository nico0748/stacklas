---
intro: D 言語の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは main 関数を含む完全なプログラムなので、app.d に貼って rdmd app.d（または ldc2 -run app.d）で実行できます。
requires: DMD 2.108 / LDC 1.38 以降（文字列補間 i"..." を使うため）
playground: https://run.dlang.org/
resources:
  - { label: DLang Tour（公式のオンラインチュートリアル）, url: https://tour.dlang.org/ }
  - { label: 言語仕様, url: https://dlang.org/spec/spec.html }
  - { label: 標準ライブラリ Phobos リファレンス, url: https://dlang.org/phobos/ }
---

### はじめの一歩

`app.d` を作って実行します。実行の入口は `main` 関数で、`std.stdio` の `writeln` で 1 行出力します。

```d
import std.stdio;

void main()
{
    writeln("Hello, World!");
    writefln("こんにちは、%s さん", "D-man");
}
```

```sh
rdmd app.d               # コンパイルしてすぐ実行（DMD に付属）
dmd -O -release app.d    # 実行ファイル app を作る
ldc2 -O3 app.d           # LLVM ベースの LDC で最適化ビルド
```

D には公式の DMD（コンパイルが速い）、LLVM ベースの LDC、GCC ベースの GDC の 3 つのコンパイラがあります。開発中は DMD、配布用は最適化の強い LDC という使い分けがよくあります。

### 変数と基本の型

`auto` で型を推論できます。変更しない値は `const` か `immutable`、コンパイル時定数は `enum` で宣言します。初期化しない変数には型ごとの初期値（`.init`）が入ります。

```d
import std.conv : to;
import std.stdio;

void main()
{
    int count = 3;
    auto price = 1.5;         // double
    auto title = "Stacklas";  // string
    bool ok = true;
    long big = 1_000_000;     // _ で桁を区切れる
    immutable limit = 10;     // 二度と変わらない値
    enum maxSize = 100;       // コンパイル時定数

    writeln(count, " ", price, " ", title, " ", ok); // 3 1.5 Stacklas true
    writeln(big, " ", limit, " ", maxSize);          // 1000000 10 100
    writeln(7 / 2, " ", 7 / 2.0, " ", 7 % 2);        // 3 3.5 1

    int zero;     // int.init は 0
    double nan;   // double.init は NaN（未初期化に気付きやすい）
    writeln(zero, " ", nan);                         // 0 nan

    writeln(cast(double) count / 2);  // 1.5（cast で型変換）
    writeln("42".to!int + 1, " ", 7.to!string ~ "!"); // 43 7!
    writeln(typeof(price).stringof, " ", int.max);   // double 2147483647
}
```

### 文字列

`string` は「変更できない文字（UTF-8）の配列」です。連結は `~`、書式化は `format`、操作は `std.string` や `std.algorithm` の関数を使います。

```d
import std.algorithm : canFind, startsWith;
import std.array : join, split;
import std.conv : text;
import std.format : format;
import std.range : walkLength;
import std.stdio;
import std.string : indexOf, replace, strip, toUpper;

void main()
{
    string lang = "dlang";
    writeln(lang.toUpper, " は ", lang.length, " 文字"); // DLANG は 5 文字
    writeln(format("%.2f|%5d|%s", 3.14159, 42, [1, 2]));  // 3.14|   42|[1, 2]

    writeln("a,b,c".split(","));               // ["a", "b", "c"]
    writeln(["x", "y", "z"].join("-"));        // x-y-z
    writeln(lang.canFind("lang"), " ", lang.startsWith("d")); // true true
    writeln("  hi  ".strip, " ", lang.indexOf("a"));          // hi 2
    writeln(lang[0 .. 1] ~ lang[1 .. $].replace("lang", "LANG")); // dLANG（$ は長さ）

    string name = "D-man";
    writeln(i"Hello, $(name)!".text); // 文字列補間（2.108 以降）

    string jp = "日本語";
    writeln(jp.length, " ", jp.walkLength); // 9 3（length はバイト数、walkLength は文字数）
    writeln(`C:\path\to "raw"`);             // バッククォートは生文字列
}
```

`import` は関数の中にも書けます。`import std.string : toUpper;` のように使う名前を限定すると、どこから来た関数かが分かりやすくなります。

### 条件分岐とループ

`if`・`while`・`for` は C 系の言語と同じです。配列や範囲をたどるときは `foreach` を使います。`switch` は文字列でも分岐でき、列挙型には全ケースの網羅を強制する `final switch` があります。

```d
import std.stdio;

enum Color { red, green, blue }

void main()
{
    int score = 72;
    if (score >= 80)
        writeln("A");
    else if (score >= 60)
        writeln("B"); // B
    else
        writeln("C");

    foreach (i; 0 .. 3)          // 0, 1, 2
        write(i, " ");
    writeln();

    foreach (i, fruit; ["apple", "banana"]) // インデックスと要素
        writeln(i, ":", fruit);

    foreach_reverse (i; 1 .. 4)  // 3, 2, 1
        write(i, " ");
    writeln();

    switch ("sat")
    {
    case "sat", "sun":
        writeln("週末"); // 週末
        break;
    default:
        writeln("平日");
    }

    Color c = Color.green;
    final switch (c) // ケースが足りないとコンパイルエラー
    {
    case Color.red:   writeln("赤"); break;
    case Color.green: writeln("緑"); break; // 緑
    case Color.blue:  writeln("青"); break;
    }
}
```

### 関数と UFCS

`a.f(b)` と書くと `f(a, b)` が呼ばれます（UFCS: 統一関数呼び出し構文）。これにより、ふつうの関数をメソッドのようにつなげて書けます。

```d
import std.stdio;

int add(int a, int b) { return a + b; }

int square(int x) => x * x; // 1 行の関数は => で書ける

string greet(string name, string greeting = "こんにちは") // 既定値
{
    return greeting ~ "、" ~ name;
}

void divmod(int a, int b, out int q, out int r) // out 引数で複数の結果を返す
{
    q = a / b;
    r = a % b;
}

void twice(ref int x) { x *= 2; } // ref で呼び出し元を書き換える

void main()
{
    writeln(add(1, 2), " ", 4.square, " ", 3.add(4).square); // 3 16 49（UFCS）
    writeln(greet("Alice"), " / ", "Bob".greet("やあ"));     // こんにちは、Alice / やあ、Bob

    int q, r;
    divmod(17, 5, q, r);
    int v = 5;
    twice(v);
    writeln(q, " ", r, " ", v); // 3 2 10

    int counter = 0;
    int next() { return ++counter; } // 入れ子の関数は外側の変数を使える
    next();
    writeln(next()); // 2

    auto shout = (string s) => s ~ "!"; // ラムダ式
    writeln(shout("d"));                // d!
}
```

関数には `pure`（副作用なし）、`nothrow`（例外を投げない）、`@safe`（メモリ安全な操作だけ）といった属性を付けられ、コンパイラが検査します。

### 配列と連想配列

動的配列（`int[]`）は `~=` で要素を追加でき、`[a .. b]` で一部を切り出したスライスを作れます。連想配列（`int[string]`）は言語に組み込まれたハッシュマップです。

```d
import std.algorithm : sort;
import std.stdio;

void main()
{
    int[] nums = [3, 1, 2];
    nums ~= 5;                 // 末尾に追加
    nums.sort();               // その場で並べ替え
    writeln(nums, " ", nums.length, " ", nums[1 .. 3]); // [1, 2, 3, 5] 4 [2, 3]
    writeln(nums[$ - 1]);      // 5（$ は長さ）

    int[3] fixed = [7, 8, 9];  // 固定長配列（値型）
    auto doubled = nums.dup;   // 独立したコピー
    doubled[] *= 2;            // 配列全体に演算（配列演算）
    writeln(fixed, " ", doubled, " ", nums); // [7, 8, 9] [2, 4, 6, 10] [1, 2, 3, 5]

    int[string] ages = ["Ann": 20, "Bob": 30];
    ages["Cid"] = 40;
    ages.remove("Bob");
    if (auto p = "Ann" in ages) // in はポインタを返す（無ければ null）
        writeln("Ann は ", *p, " 歳"); // Ann は 20 歳
    writeln(ages.get("Dan", -1));        // -1（無いときの既定値）
    foreach (name; ages.keys.sort)       // 連想配列の順序は不定なので並べ替える
        writeln(name, " ", ages[name]);
}
```

スライスは元の配列とメモリを共有します。独立したコピーが必要なときは `.dup` を使います。

### 構造体とクラス

`struct` は値型で、代入するとコピーされます。`class` は参照型で、継承とインターフェースを使えます。メモリはガベージコレクション（GC）で管理されます。

```d
import std.format : format;
import std.math : PI;
import std.stdio;

struct Tool
{
    string name;
    int stars;

    bool popular() const => stars >= 10_000; // const: メンバーを変更しない
    void star(int n) { stars += n; }
}

interface Shape
{
    double area() const;
}

class Rect : Shape
{
    double w, h;
    this(double w, double h) { this.w = w; this.h = h; } // コンストラクタ
    double area() const => w * h;
    override string toString() const => format("Rect(%sx%s)", w, h);
}

class Circle : Shape
{
    double r;
    this(double r) { this.r = r; }
    double area() const => PI * r * r;
}

void main()
{
    auto hugo = Tool("hugo");
    hugo.star(80_000);
    auto copy = hugo; // 値のコピー
    copy.stars = 0;
    writeln(hugo.name, " ", hugo.stars, " ", hugo.popular, " ", copy.stars); // hugo 80000 true 0

    Shape[] shapes = [cast(Shape) new Rect(3, 4), new Circle(1)]; // 共通の型を明示
    foreach (s; shapes)
        writefln("%.2f", s.area); // 12.00 / 3.14
    writeln(new Rect(2, 5)); // Rect(2x5)

    if (auto rect = cast(Rect) shapes[0]) // ダウンキャスト（失敗すると null）
        writeln("幅は ", rect.w); // 幅は 3
}
```

引数のない関数は `hugo.popular` のように `()` を省略して呼べます。

### エラー処理と scope 文

エラーは例外で知らせ、`try` / `catch` / `finally` で受け止めます。`scope(exit)` を使うと、スコープを抜けるときの後片付けを確保した直後に書けます。

```d
import std.conv : ConvException, to;
import std.exception : enforce;
import std.stdio;

class ConfigException : Exception
{
    this(string msg) { super(msg); }
}

int parsePort(string text)
{
    int port = text.to!int; // 数値でなければ ConvException
    enforce(port > 0 && port < 65_536, "範囲外のポート番号: " ~ text); // 条件を満たさなければ例外
    return port;
}

void main()
{
    try
    {
        parsePort("http");
    }
    catch (ConvException e)
    {
        writeln("数値ではありません"); // 数値ではありません
    }

    try
    {
        parsePort("70000");
    }
    catch (Exception e)
    {
        writeln(e.msg); // 範囲外のポート番号: 70000
    }

    {
        writeln("開く");
        scope(exit) writeln("閉じる");      // ブロックを抜けるとき必ず実行
        scope(failure) writeln("失敗した"); // 例外で抜けたときだけ実行
        writeln("処理中");
    } // 開く → 処理中 → 閉じる

    try
        throw new ConfigException("PORT がありません");
    catch (ConfigException e)
        writeln(e.msg); // PORT がありません
}
```

### テンプレートとコンパイル時処理

`!` の後ろにテンプレート引数を書きます。`static if` でコンパイル時に分岐でき、ふつうの関数もコンパイル時に実行（CTFE）できます。

```d
import std.stdio;
import std.traits : isNumeric;

T maxOf(T)(T a, T b) => a > b ? a : b;

auto twice(T)(T x) if (isNumeric!T) => x * 2; // テンプレート制約

struct Stack(T)
{
    T[] items;
    void push(T v) { items ~= v; }
    T pop()
    {
        auto v = items[$ - 1];
        items = items[0 .. $ - 1];
        return v;
    }
}

string describe(T)()
{
    static if (is(T == string))
        return "文字列";
    else static if (isNumeric!T)
        return "数値";
    else
        return "その他";
}

int fib(int n) => n < 2 ? n : fib(n - 1) + fib(n - 2);

void main()
{
    writeln(maxOf(3, 7), " ", maxOf!string("go", "rust")); // 7 rust
    writeln(twice(21), " ", twice(1.5));                   // 42 3
    // twice("abc"); // エラー: 制約を満たさない

    Stack!string s;
    s.push("a");
    s.push("b");
    writeln(s.pop()); // b

    writeln(describe!int, " ", describe!string); // 数値 文字列

    enum f20 = fib(20); // enum に入れるとコンパイル時に計算される
    writeln(f20);       // 6765

    mixin("int generated = 42;"); // 文字列からコードを生成
    writeln(generated);           // 42
}
```

### レンジとアルゴリズム

D の標準ライブラリは「レンジ」（順にたどれるもの）を中心に作られています。UFCS で関数をつなげると、遅延評価のパイプラインになります。

```d
import std.algorithm;
import std.array : array;
import std.range;
import std.stdio;

struct User
{
    string name;
    int age;
}

void main()
{
    auto nums = [5, 3, 8, 1, 4];
    auto evensSquared = nums.filter!(n => n % 2 == 0).map!(n => n * n);
    writeln(evensSquared);                  // [64, 16]（必要になったときに計算）
    writeln(nums.sum, " ", nums.maxElement); // 21 8

    writeln(iota(1, 11).filter!(n => n % 3 == 0).array); // [3, 6, 9]
    writeln(nums.dup.sort.uniq.take(3));                 // [1, 3, 4]

    auto users = [User("Bob", 30), User("Ann", 20), User("Cid", 25)];
    users.sort!((a, b) => a.age < b.age);
    writeln(users.map!(u => u.name).join(", ")); // Ann, Cid, Bob

    foreach (i, n; nums.enumerate.take(2)) // インデックス付きで先頭 2 件
        write(i, ":", n, " ");             // 0:5 1:3
    writeln();

    writeln(nums.chunks(2)); // [[5, 3], [8, 1], [4]]
}
```

### unittest と契約

`unittest` ブロックをソースに直接書き、`-unittest` を付けてコンパイルすると実行されます。関数には事前条件（`in`）と事後条件（`out`）も書けます。

```d
int divide(int a, int b)
in (b != 0, "0 では割れません")         // 事前条件
out (r; r * b <= a)                     // 事後条件（r は戻り値）
{
    return a / b;
}

unittest
{
    assert(divide(10, 2) == 5);
    assert(divide(7, 2) == 3);
}

void main()
{
    import std.stdio : writeln;
    writeln(divide(9, 3)); // 3
}
```

```sh
rdmd -unittest app.d   # unittest だけを実行（「1 modules passed unittests」と出て main は動かない）
dub test               # dub のプロジェクトではこちら
```

契約と `assert` は `-release` でビルドすると取り除かれます。外部からの入力の検査には `enforce` を使います。

### モジュールと dub

1 ファイルが 1 モジュールです。プロジェクトとパッケージの管理には公式のビルドツール dub を使います。

```sh
dub init -n hello     # dub.json と source/app.d を作る（-n は質問を省略）
cd hello
dub run               # ビルドして実行
dub add mir-algorithm # code.dlang.org のパッケージを依存に追加
```

```d
// source/greet.d
module greet;

string hello(string name) => "こんにちは、" ~ name;

private string secret() => "外からは見えない"; // private はモジュールの外から使えない
```

```d
// source/app.d
import std.stdio;
import greet : hello;

void main()
{
    writeln(hello("Alice")); // こんにちは、Alice
}
```

### よく使う標準ライブラリ

```d
import std.datetime.systime : Clock;
import std.file : exists, readText, remove, write;
import std.json;
import std.stdio;
import std.string : lineSplitter;

void main()
{
    write("note.txt", "1 行目\n2 行目\n"); // ファイルに丸ごと書く
    foreach (line; readText("note.txt").lineSplitter) // 丸ごと読んで行に分ける
        writeln("[", line, "]"); // [1 行目] / [2 行目]

    auto f = File("note.txt"); // 1 行ずつ読む
    foreach (line; f.byLine)
        writeln(line.length);  // 8 / 8（バイト数）
    f.close();
    remove("note.txt");
    writeln(exists("note.txt")); // false

    JSONValue j = parseJSON(`{"name":"Ann","age":20,"tags":["d"]}`);
    writeln(j["name"].str, " ", j["age"].integer, " ", j["tags"][0].str); // Ann 20 d
    j["age"] = 21;
    writeln(j.toString); // {"age":21,"name":"Ann","tags":["d"]}

    auto now = Clock.currTime();
    writeln(now.year >= 2026); // true
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示する関数 `topWords(string text, size_t n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```d
import std.algorithm;
import std.array : array;
import std.ascii : isAlpha;
import std.range : take;
import std.stdio;
import std.typecons : Tuple, tuple;
import std.uni : toLower;

Tuple!(string, int)[] topWords(string text, size_t n)
{
    int[string] counts;
    foreach (word; text.toLower.splitter!(c => !c.isAlpha && c != '\''))
        if (word.length)
            counts[word]++;

    return counts.byKeyValue
        .map!(kv => tuple(kv.key, kv.value))
        .array
        .sort!((a, b) => a[1] != b[1] ? a[1] > b[1] : a[0] < b[0]) // 回数の多い順、同数なら辞書順
        .take(n)
        .array;
}

void main()
{
    foreach (wc; topWords("The cat and the hat. The END and the start", 3))
        writeln(wc[0], " ", wc[1]);
    // the 4
    // and 2
    // cat 1
}
```

</details>
