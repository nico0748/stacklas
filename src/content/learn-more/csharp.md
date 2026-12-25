---
can:
  - { text: ラムダの引数と戻り値に型を書くだけで、入力の検査まで付いた Web API を作れる, see: ASP.NET Core 11 で型から API を作る }
  - { text: データベースの検索条件を、SQL ではなく C# のラムダで書いて型の検査を受けられる, see: EF Core 11 でラムダを SQL にする }
  - { text: .NET を入れていない PC でも動く、1.5 MB ほどの実行ファイルを作れる, see: 大きいフォルダーを探す 1 ファイルのコマンド }
  - { text: 1 GB を超えるログを、300 MB ほどのメモリーのまま、読みながら集計できる, see: 1 GB のログを流れ作業で集計する }
  - { text: ゲームの敵の動きを、状態を表す変数なしで、上から順に台本のように書ける, see: コルーチンで見張りの動きを台本にする }
checked: .NET SDK 11.0.101（C# 15、Linux）で実行。ASP.NET Core 11.0、EF Core 11.0（SQLite）、Blazor 11.0（Chromium で操作）、xUnit v3 4.0。Unity では動かしていない
note: コードは app.cs のような 1 つのファイルに保存し、dotnet run app.cs で実行します。別の手順が要る節には、その方法を書いています。
---

## この言語ならではの書き方

### SQL に似たクエリ式

> 結合や並べ替えを `from` から `select` までの 1 つの文で書き、同じ構文を自作の型にも使う。

```csharp
Tool[] tools = [
    new("Vite", "js", 70), new("SWC", "rust", 31),
    new("esbuild", "go", 38), new("Rolldown", "rust", 11),
];
(string Code, string Name)[] langs = [("js", "JavaScript"), ("rust", "Rust"), ("go", "Go")];
var min = 20;

var report =
    from t in tools
    join l in langs on t.Lang equals l.Code
    let stars = t.Stars * 1000                      // 途中の値に名前を付ける
    where stars > min * 1000
    orderby l.Name descending
    select $"{l.Name}/{t.Name} {stars:N0}";

Console.WriteLine(string.Join(", ", report));
// Rust/SWC 31,000, JavaScript/Vite 70,000, Go/esbuild 38,000

min = 35;                                           // あとから変えると…
Console.WriteLine(string.Join(", ", report));       // JavaScript/Vite 70,000, Go/esbuild 38,000

record Tool(string Name, string Lang, int Stars);
```

コンパイラは、クエリ式を `tools.Join(…).Where(…)` というメソッドの呼び出しに書き換えます。`report` に入るのは結果ではなく手順で、`min` も読むたびに見に行くため、2 回目の表示は変わります。`join` と `let` があるときはクエリ式、`Where` と `Select` だけならメソッドの形が短く済みます。

書き換えで使われるのは名前だけです。`Select` と `SelectMany` を持つ型なら、コレクションでなくてもクエリ式に書けます。次の例は、最初の失敗で残りを飛ばす型です。

```csharp
Result<int> Port(string s) => int.TryParse(s, out var n) ? new(n, null) : new(0, $"数値ではない: {s}");
Result<int> InRange(int n) => n is > 0 and < 65536 ? new(n, null) : new(0, $"範囲外: {n}");

foreach (var (outer, inner) in new[] { ("8080", "80"), ("8080", "http"), ("99999", "x") })
{
    var rule =
        from a in Port(outer)
        from checkedPort in InRange(a)
        from b in Port(inner)
        select $"{checkedPort}->{b}";
    Console.WriteLine(rule.Error ?? rule.Value);    // 8080->80 / 数値ではない: http / 範囲外: 99999
}

record Result<T>(T Value, string? Error)
{
    public Result<R> Select<R>(Func<T, R> f) =>
        Error is null ? new(f(Value), null) : new(default!, Error);
    public Result<R> SelectMany<M, R>(Func<T, Result<M>> next, Func<T, M, R> join) =>
        Error is null ? next(Value).Select(m => join(Value, m)) : new(default!, Error);
}
```

### デリゲートと event

> 進み具合や完了の知らせを、受け取りたい側が後から何人でも登録できるようにする。

```csharp
var download = new Download();
EventHandler<int> log = (sender, percent) => Console.WriteLine($"ログ {percent}%");

download.Progress += (sender, percent) => Console.WriteLine($"画面 {percent}%");
download.Progress += log;
download.Run(50);                             // 画面 50% / ログ 50%

download.Progress -= log;                     // 登録したときの変数で外す
download.Progress -= (sender, percent) => Console.WriteLine($"画面 {percent}%");  // 外れない
download.Run(100);                            // 画面 100%

Func<int, int> f = x => x + 1;
f += x => x * 10;                             // どちらも 2 を受け取る
Console.WriteLine(f(2));                      // 20（最後の戻り値だけが残る）

class Download
{
    public event EventHandler<int>? Progress;
    public void Run(int percent) => Progress?.Invoke(this, percent);   // 登録がなければ null
}
```

ラムダを入れる変数の型をデリゲートといいます。デリゲートは処理を 1 つではなく並びとして持ち、`+=` で足し、`-=` で外し、呼ぶと順に実行します。`event` を付けると、クラスの外からできるのが `+=` と `-=` だけになり、`download.Progress(…)` と勝手に知らせを出すと `error CS0070` で止まります。

同じ文面のラムダを書き直しても別の処理とみなされるので、2 つ目の `-=` は何もせず、エラーにもなりません。長く生きるオブジェクトの `event` に登録したままにすると、登録した側もメモリーに残り続けます。外す予定があるなら、`log` のように変数に入れておきます。受け取る相手が 1 つなら、`event` ではなく引数に `Action<int>` を取ります。

### field と init で値を守るプロパティ

> `job.Retries = 5` という普通の代入の形のまま、検査や整形を挟む。

```csharp
var job = new Job { Name = "  Nightly Build " };
job.Retries = 5;
Console.WriteLine($"[{job.Name}] {job.Slug} {job.Retries}");   // [Nightly Build] nightly-build 5
try { job.Retries = 99; }
catch (ArgumentOutOfRangeException e) { Console.WriteLine(e.Message); }  // 0〜10 で指定

var release = job with { Name = "Release" };
Console.WriteLine($"{release.Name} {release.Slug}");           // Release nightly-build（古いまま）

record Job
{
    public required string Name { get; init => field = value.Trim(); }
    public int Retries
    {
        get;
        set => field = value is >= 0 and <= 10
            ? value
            : throw new ArgumentOutOfRangeException(null, "0〜10 で指定");
    } = 1;
    public string Slug => field ??= Name.ToLower().Replace(' ', '-');    // 最初に読まれたとき 1 回だけ計算
}
```

プロパティは、代入の形をしたメソッドの呼び出しです。`field`（C# 14 以降）は、コンパイラが裏に用意する変数を指します。以前は `private int _retries;` を自分で宣言していました。呼ぶ側の書き方は、検査を足す前と後で変わりません。

`required` は渡し忘れを、`init` は作ったあとの代入をコンパイルエラーにします。

```text
error CS9035: Required member 'Job.Name' must be set in the object initializer or attribute constructor.
error CS8852: Init-only property or indexer 'Job.Name' can only be assigned in an object initializer, …
```

`with` は、裏の変数ごと写してから、指定した項目だけを `init` に通します。そのため `Slug` には、写す前に計算した値が残ります。ほかの項目から作る値を `with` で写す型に持たせるときは、`??=` で覚えず、毎回計算します。

### 代入するたびに写しができる構造体

> 座標のような小さな値を、1 件ずつメモリーを確保せずに 100 万件並べる。

```csharp
using System.Runtime.InteropServices;

Vec[] array = [new(1, 2)];
List<Vec> list = [new(1, 2)];

array[0].X = 9;                                       // 配列の要素は、変数そのもの
var copy = list[0];                                   // List から出てくるのは写し
copy.X = 9;
Console.WriteLine($"{array[0].X} {list[0].X}");       // 9 1

list[0] = list[0] with { X = 5 };                     // 作り直して入れる
foreach (ref var v in CollectionsMarshal.AsSpan(list)) v.X *= 10;   // ref なら中身を直接触れる
Console.WriteLine(list[0].X);                         // 50

Console.WriteLine($"{Allocated(() => new Vec[1_000_000]):N0}");     // 8,000,024
Console.WriteLine($"{Allocated(Objects):N0}");                        // 32,000,024 前後

VecClass[] Objects()
{
    var all = new VecClass[1_000_000];
    for (var i = 0; i < all.Length; i++) all[i] = new(1, 2);
    return all;
}
long Allocated(Func<object> make)                     // 確保したバイト数
{
    var before = GC.GetAllocatedBytesForCurrentThread();
    make();
    return GC.GetAllocatedBytesForCurrentThread() - before;
}

record struct Vec(float X, float Y);
record VecClass(float X, float Y);
```

`struct` の変数には、参照ではなく中身が入ります。配列にすると 8 バイトの `Vec` が隙間なく並び、クラスのように 1 件ずつのオブジェクトと、そこを指す参照は要りません。

代わりに、代入、引数、戻り値のたびに中身が写されます。`list[0].X = 9` は写しを書き換えるだけで無意味なので、コンパイラが止めます。

```text
error CS1612: Cannot modify the return value of 'List<Vec>.this[int]' because it is not a variable
```

`readonly` のフィールドに置いた構造体では、自分を書き換えるメソッドも写しに対して動き、こちらはエラーになりません。構造体は `readonly record struct` にして変更を禁じ、変えるときは `with` で作り直すと、この取り違えが起きません。

### foreach と await を既存の型に足す

> `foreach (var i in 1..4)` のように、標準の型を後から言語の構文に対応させる。

```csharp
using System.Runtime.CompilerServices;

foreach (var i in 1..4) Console.Write($"{i} ");              // 1 2 3
Console.WriteLine();

await TimeSpan.FromMilliseconds(50);                         // 時間を待つ
var (user, orders) = await (LoadUser(), LoadOrders());       // 型の違う 2 つを同時に待つ
Console.WriteLine($"{user} {orders.Length}");                // ann 3

var (host, path) = new Uri("https://example.com/docs/linq");
Console.WriteLine($"{host} {path}");                         // example.com /docs/linq

async Task<string> LoadUser() { await Task.Delay(100); return "ann"; }
async Task<int[]> LoadOrders() { await Task.Delay(100); return [1, 2, 3]; }

static class Patterns
{
    extension(Range range)
    {
        public IEnumerator<int> GetEnumerator()
        {
            for (var i = range.Start.Value; i < range.End.Value; i++) yield return i;
        }
    }
    extension(TimeSpan time)
    {
        public TaskAwaiter GetAwaiter() => Task.Delay(time).GetAwaiter();
    }
    extension<A, B>((Task<A> First, Task<B> Second) tasks)
    {
        public TaskAwaiter<(A, B)> GetAwaiter() => Both(tasks.First, tasks.Second).GetAwaiter();
    }
    extension(Uri uri)
    {
        public void Deconstruct(out string host, out string path) =>
            (host, path) = (uri.Host, uri.AbsolutePath);
    }
    static async Task<(A, B)> Both<A, B>(Task<A> a, Task<B> b)
    {
        await Task.WhenAll(a, b);                            // 片方が失敗しても、両方の終わりを待つ
        return (await a, await b);
    }
}
```

`foreach` は `GetEnumerator`、`await` は `GetAwaiter`、分解は `Deconstruct` という名前のメソッドを探すだけで、特定のインターフェースを求めません。拡張メソッドでもよいので、自分では書き換えられない `Range` や `TimeSpan` にも足せます。`extension` ブロックは C# 14 以降の書き方で、それより前の `this Range range` の形でも同じことができます。

`Task.WhenAll` は同じ型の結果を配列で返すので、型の違う 2 つを待つと `Task` を個別に読み直すことになります。タプルの `GetAwaiter` はその手間を消します。標準の型への拡張は `using` したファイル全体の書き方を変えるので、チームで使うものを 1 か所に決めておきます。

### union で戻り値の種類を限る

> 「見つかった・ない・待つ」の扱い忘れを、実行する前にコンパイラに知らせてもらう。

C# 15（.NET 11）以降の機能です。

```csharp
foreach (var name in new[] { "vite", "???", "slow" }) Console.WriteLine(Show(Find(name)));
// Vite (70,000) / ??? はない / 30 秒待つ

FindResult Find(string name) => name switch
{
    "vite" => new Tool("Vite", 70_000),           // そのまま返せば FindResult に変わる
    "slow" => TimeSpan.FromSeconds(30),
    _ => new NotFound(name),
};

string Show(FindResult result) => result switch   // _ => がなくても、すべてを扱ったと分かる
{
    Tool t => $"{t.Name} ({t.Stars:N0})",
    NotFound(var name) => $"{name} はない",
    TimeSpan wait => $"{wait.TotalSeconds} 秒待つ",
};

union FindResult(Tool, NotFound, TimeSpan);       // この 3 つの型のどれか
record Tool(string Name, int Stars);
record NotFound(string Name);
```

`union` は、関係のない型どうしを「このどれか」としてまとめます。`TimeSpan` のような標準の型も、継承の関係を作らずに入れられます。型を 1 つ増やすと、対応していない `switch` に警告が出ます。

```text
warning CS8509: The switch expression does not handle all possible values of its input type
(it is not exhaustive). For example, the pattern 'System.TimeSpan' is not covered.
```

共通のプロパティやメソッドを持つ仲間なら、`closed record Shape;` と書いて継承させます。`closed` の型から直接派生できるのは同じアセンブリ（1 回のビルドでできる DLL や実行ファイル）の中だけなので、こちらも `_ =>` なしで網羅を調べられます。

`union` は構造体なので、`default` や `new FindResult[3]` の要素は、どの型も入っていない状態になります。`switch` に渡すとコンパイルは通り、実行時に `SwitchExpressionException` が出ます。

## 一歩進んだ記法

### ラムダを式木として読む

> 書いたラムダを実行せずに中身を調べ、SQL など別の言葉に訳す。

```csharp
#:property PublishAot=false

using System.Linq.Expressions;

var lang = "rust";
Expression<Func<Tool, bool>> filter = t => t.Stars > 10_000 && t.Lang == lang;

Console.WriteLine(filter.Body.NodeType);                         // AndAlso
var values = new List<object?>();
Console.WriteLine(ToSql(filter.Body));                           // ((Stars > @p0) AND (Lang = @p1))
Console.WriteLine(string.Join(", ", values));                    // 10000, rust
Console.WriteLine(filter.Compile()(new("SWC", "rust", 31_000))); // True（普通の関数に戻す）

string ToSql(Expression e) => e switch
{
    BinaryExpression b => $"({ToSql(b.Left)} {Op(b.NodeType)} {ToSql(b.Right)})",
    MemberExpression { Expression: ParameterExpression } column => column.Member.Name,   // t.Stars
    ConstantExpression c => Param(c.Value),                                              // 10_000
    MemberExpression outer => Param(Expression.Lambda(outer).Compile().DynamicInvoke()), // lang
    _ => throw new NotSupportedException($"SQL にできない: {e}"),
};
string Param(object? value) { values.Add(value); return $"@p{values.Count - 1}"; }
string Op(ExpressionType type) => type switch
{
    ExpressionType.AndAlso => "AND",
    ExpressionType.Equal => "=",
    ExpressionType.GreaterThan => ">",
    _ => throw new NotSupportedException($"{type}"),
};

record Tool(string Name, string Lang, int Stars);
```

同じラムダでも、代入先が `Func<…>` なら実行できるコードに、`Expression<Func<…>>` なら式の構造を表すオブジェクトの木になります。EF Core が `Where(t => t.Stars > 10_000)` を SQL の `WHERE` に変えられるのは、この木を読んでいるからです。外側の変数 `lang` は値ではなく「変数を読む式」として入るので、訳す側が値を取り出します。

木にできるのは式だけです。C# の新しい構文にも対応していないものが多く、パターンや `?.` は使えません。

```text
n => { return n > 1; }  // error CS0834: A lambda expression with a statement body cannot be converted to an expression tree
n => n is > 1           // error CS8122: An expression tree may not contain an 'is' pattern-matching operator.
n => n?.Length          // error CS8072: An expression tree lambda may not contain a null propagating operator.
```

### 補間文字列を部品のまま受け取る

> 出さないログの文字列を作らずに済ませ、SQL の値も混ざる前に取り分ける。

```csharp
using System.Runtime.CompilerServices;
using System.Text;

var log = new Log { Verbose = false };
log.Debug($"集計: {Slow()} 件");                       // 何も起きない（Slow も呼ばれない）
log.Verbose = true;
log.Debug($"集計: {Slow()} 件");                       // (重い計算) / 集計: 42 件

int Slow() { Console.WriteLine("(重い計算)"); return 42; }

class Log
{
    public bool Verbose { get; set; }
    public void Debug([InterpolatedStringHandlerArgument("")] DebugText text)   // "" は this のこと
    {
        if (Verbose) Console.WriteLine(text.Buffer);
    }
}

[InterpolatedStringHandler]
struct DebugText
{
    public StringBuilder? Buffer { get; }
    public DebugText(int literalLength, int holes, Log log, out bool enabled)
    {
        enabled = log.Verbose;                         // false なら、{} の中は評価されない
        if (enabled) Buffer = new StringBuilder(literalLength);
    }
    public void AppendLiteral(string text) => Buffer!.Append(text);
    public void AppendFormatted<T>(T value) => Buffer!.Append(value);
}
```

`$"…"` は、受け取る引数の型によって別のコードになります。`string` なら 1 本の文字列に、`[InterpolatedStringHandler]` の付いた型なら、固定部分と値を順に渡す `Append…` の呼び出しに変わります。呼ぶ側は普通の補間文字列のまま、要らないときの計算だけが消えます。

自作しなくても、引数を `FormattableString` にすれば、書式と値を分けて受け取れます。

```csharp
var name = "' OR 1=1 --";
Query($"SELECT * FROM users WHERE name = {name} AND age > {20}");
// SELECT * FROM users WHERE name = @p0 AND age > @p1
// ' OR 1=1 -- | 20

void Query(FormattableString sql)
{
    var names = Enumerable.Range(0, sql.ArgumentCount).Select(i => $"@p{i}").ToArray();
    Console.WriteLine(string.Format(sql.Format, names));
    Console.WriteLine(string.Join(" | ", sql.GetArguments()));
}
```

`var sql = $"…"; Query(sql);` と一度変数に入れると、そこで `string` になり、`cannot convert from 'string' to 'System.FormattableString'` で止まります。値がつながった SQL を誤って渡せないので、`Query(string)` は用意せずにおきます。

### Span で文字列を切り出さずに読む

> 1 万行のログを、途中の文字列を 1 つも作らずに読む。

```csharp
var lines = Enumerable.Range(0, 10_000).Select(i => $"2026-03-01,GET,/items/{i},200,{i % 50}");
var log = string.Join('\n', lines);

Console.WriteLine(WithSplit() == WithSpan());         // True
Console.WriteLine($"{Allocated(WithSplit):N0}");      // 3,503,176
Console.WriteLine($"{Allocated(WithSpan):N0}");       // 0

int WithSplit() => log.Split('\n').Sum(line => int.Parse(line.Split(',')[4]));

int WithSpan()
{
    var total = 0;
    foreach (ReadOnlySpan<char> line in log.AsSpan().EnumerateLines())
        total += int.Parse(line[(line.LastIndexOf(',') + 1)..]);
    return total;
}

long Allocated(Func<int> run)                         // 確保したバイト数
{
    var before = GC.GetAllocatedBytesForCurrentThread();
    run();
    return GC.GetAllocatedBytesForCurrentThread() - before;
}
```

`Split` や `text[3..8]` は、切り出すたびに新しい文字列を作ります。`ReadOnlySpan<char>` は元の文字列の「どこから何文字」を指すだけなので、`[..]` で狭めても写しができません。`int.Parse` や `IndexOf` など、標準ライブラリの多くのメソッドが `Span` も受け取ります。

`Span` は、指している先より長生きしないように、スタックにしか置けません。クラスのフィールドにはできず、`await` もまたげません。

```csharp
ReadOnlySpan<char> head = "a,b".AsSpan(0, 1);
await Task.Yield();
Console.WriteLine(head.Length);
// error CS4007: Instance of type 'System.ReadOnlySpan<char>' cannot be preserved across
//   'await' or 'yield' boundary.
```

非同期の処理に渡すときは `ReadOnlyMemory<char>` を使い、読む直前に `.Span` で取り出します。読むのが数百行なら、`Split` のままで困りません。

### 静的抽象メンバーで T.TryParse を呼ぶ

> 「文字列から作れる型なら何でも」という条件を付けて、設定の読み取りを 1 つにまとめる。

```csharp
Environment.SetEnvironmentVariable("PORT", "8080");
Environment.SetEnvironmentVariable("TIMEOUT", "00:00:30");
Environment.SetEnvironmentVariable("MAX_BODY", "20MB");

Console.WriteLine(Env("PORT", 3000) + 1);                       // 8081
Console.WriteLine(Env("TIMEOUT", TimeSpan.Zero).TotalSeconds);  // 30
Console.WriteLine(Env("MAX_BODY", new Size(0)).Bytes);          // 20971520
Console.WriteLine(Env("RETRIES", 5));                           // 5（未設定なので既定値）
try { Env("MAX_BODY", 0); }
catch (FormatException e) { Console.WriteLine(e.Message); }     // MAX_BODY=20MB は Int32 として読めません

T Env<T>(string key, T fallback) where T : IParsable<T> =>
    Environment.GetEnvironmentVariable(key) is not { } text ? fallback
    : T.TryParse(text, null, out var value) ? value
    : throw new FormatException($"{key}={text} は {typeof(T).Name} として読めません");

readonly record struct Size(long Bytes) : IParsable<Size>
{
    public static Size Parse(string s, IFormatProvider? provider) =>
        TryParse(s, provider, out var size) ? size : throw new FormatException(s);

    public static bool TryParse(string? s, IFormatProvider? provider, out Size size)
    {
        var ok = long.TryParse(s?.Replace("MB", ""), out var n);
        size = new Size(n * 1024 * 1024);
        return ok;
    }
}
```

インターフェースに `static abstract` のメンバーを宣言すると、`T.TryParse(…)` のように、値ではなく型引数に対して呼べます（C# 11 以降）。`IParsable<T>` はその 1 つで、`int`、`Guid`、`DateOnly` など標準の型の多くが実装しています。`Size` のような自作の型も、実装すれば同じ `Env` に渡せます。

`T.Zero` や `+` を使える `INumber<T>` も同じ仕組みです。`TryParse` は値からは呼べないので、`IParsable<int> p` という変数を作っても使い道がありません。いつも `where T : IParsable<T>` という制約の形で使います。

### partial の中身をコンパイル時に作らせる

> 宣言だけを書き、正規表現の照合や C の関数を呼ぶコードを生成させる。

```csharp
#:property AllowUnsafeBlocks=true

using System.Runtime.InteropServices;
using System.Text.RegularExpressions;

var line = "2026-03-01 09:00 ERROR [db] timeout after 30s";
if (Log.Line.Match(line) is { Success: true } m)
{
    string G(string name) => m.Groups[name].Value;
    Console.WriteLine($"{G("level")} / {G("area")} / {G("text")}");
}
// ERROR / db / timeout after 30s

Span<double> loads = stackalloc double[3];
Native.getloadavg(loads, loads.Length);
Console.WriteLine($"{loads[0]:F2} {loads[1]:F2} {loads[2]:F2}");  // 8.96 4.46 2.75（実行のたびに変わる）
Console.WriteLine(Native.Utf8Length("日本"));                      // 6

static partial class Log
{
    [GeneratedRegex(@"(?<level>[A-Z]+) \[(?<area>\w+)\] (?<text>.+)$")]
    public static partial Regex Line { get; }
}

static partial class Native                                        // Linux と macOS 用
{
    [LibraryImport("libc")]
    public static partial int getloadavg(Span<double> loads, int count);

    [LibraryImport("libc", EntryPoint = "strlen", StringMarshalling = StringMarshalling.Utf8)]
    public static partial nuint Utf8Length(string text);
}
```

`partial` のメソッドやプロパティは、宣言と中身を別の場所に書けます。属性を付けると、コンパイラに組み込まれたソースジェネレーターが中身の C# を書き、一緒にコンパイルします。`[GeneratedRegex]` は照合の手順を専用のコードにするので、実行時にパターンを解釈する時間がかからず、パターンの書き間違いはビルドで見つかります。

`[LibraryImport]` は、C のライブラリの関数を呼ぶコードを作ります。`string` と `char*`、`Span` とポインターの橋渡しも生成されるので、C 側のコードは要りません。引数の型が C の宣言と合っているかは誰も調べないため、間違えるとプロセスごと落ちるか、おかしな値が返ります。パターンが実行時に決まる正規表現には、普通の `new Regex(…)` を使います。

## 小さな実装例

### 1 GB のログを流れ作業で集計する

> 読む係と数える係を同時に動かしながら、メモリーに溜まる量に上限を付ける。

1 行に 1 つの JSON が並ぶアクセスログから、平均応答時間の長い URL を 3 つ表示するコマンドです。`slow-api.cs` として保存します。

```csharp
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Threading.Channels;

var clock = Stopwatch.StartNew();
var queue = Channel.CreateBounded<string[]>(16);        // 16 束たまったら、読む側が待つ
var broken = 0;
var workers = Enumerable.Range(0, Environment.ProcessorCount).Select(_ => Task.Run(Work)).ToArray();
await Read(args[0]);

var totals = (await Task.WhenAll(workers)).SelectMany(stats => stats)
    .GroupBy(p => p.Key, p => p.Value)
    .Select(g => (Path: g.Key, Count: g.Sum(s => s.Count),
                  Ms: g.Sum(s => s.Ms), Errors: g.Sum(s => s.Errors)))
    .ToList();
foreach (var t in totals.OrderByDescending(t => t.Ms / t.Count).Take(3))
    Console.WriteLine(
        $"{t.Path,-12} 平均 {t.Ms / t.Count,3} ms  {t.Count:N0} 件  5xx {t.Errors:N0} 件");
var peak = Process.GetCurrentProcess().PeakWorkingSet64 >> 20;
var seconds = clock.Elapsed.TotalSeconds;
Console.WriteLine($"{totals.Sum(t => t.Count):N0} 行（壊れた行 {broken}）{seconds:F1} 秒、最大 {peak} MB");

async Task Read(string path)
{
    Exception? error = null;
    try
    {
        foreach (var lines in File.ReadLines(path).Chunk(2000))
            await queue.Writer.WriteAsync(lines);
    }
    catch (Exception e) { error = e; }
    queue.Writer.Complete(error);                       // 終わり（または失敗）を全員に知らせる
}

async Task<Dictionary<string, Stat>> Work()
{
    var stats = new Dictionary<string, Stat>();         // 係ごとに別の表なので、ロックは要らない
    await foreach (var lines in queue.Reader.ReadAllAsync())
        foreach (var line in lines)
            try
            {
                using var json = JsonDocument.Parse(line);
                var row = json.RootElement;
                var url = row.GetProperty("path").GetString()!;
                var error = row.GetProperty("status").GetInt32() >= 500 ? 1 : 0;
                var ms = row.GetProperty("ms").GetInt32();      // 値を全部読んでから、表に足す
                ref var s = ref CollectionsMarshal.GetValueRefOrAddDefault(stats, url, out _);
                s = new(s.Count + 1, s.Ms + ms, s.Errors + error);
            }
            catch (Exception) { Interlocked.Increment(ref broken); }   // 形の違う行は数えて飛ばす
    return stats;
}

record struct Stat(int Count, long Ms, int Errors);
```

```json
{"time":"2026-03-01T09:00:00Z","path":"/api/search","status":200,"ms":106}
```

この形の行が 1,500 万行、1.1 GB あるファイルを調べた結果です。時間とメモリーは環境で変わります。

```sh
dotnet run -c Release slow-api.cs access.jsonl
```

```text
/api/search  平均 179 ms  2,144,245 件  5xx 4,465 件
/login       平均  89 ms  2,142,755 件  5xx 4,145 件
/api/orders  平均  59 ms  2,139,730 件  5xx 4,080 件
14,999,985 行（壊れた行 15）8.1 秒、最大 308 MB
```

`Channel` は、`await` で待てる行列です。上限を 16 束にしたので、数える側が遅ければ `WriteAsync` のところで読む側が待ち、読んだ行は溜まり続けません。218 MB のファイルで試しても最大は同じ 300 MB ほどで、大半は、GC（ガベージコレクション）がまだ片付けていない使用済みの文字列です。

コアの数だけ動く `Work` は、それぞれ自分の `stats` に数え、最後に 1 つにまとめます。1 つの `Dictionary` を全員で書き換えると、中身が壊れるか例外になります。ただし読む係は 1 人なので、`Work` を増やしても速さは読む速さで頭打ちになります。4 コアの環境で 218 MB のファイルを試すと、`Work` が 1 つでも時間はほぼ同じでした。`queue.Writer.Complete` を呼び忘れると、`ReadAllAsync` は次の行を待ち続け、プログラムが終わりません。

### 大きいフォルダーを探す 1 ファイルのコマンド

> 作ったコマンドを、.NET の入っていない PC でも動く 1 つのファイルにして配る。

2 階層目までのフォルダーごとに容量を合計し、大きい順に 5 つ表示します。`big-dirs.cs` として保存します。

```csharp
#!/usr/bin/env dotnet
#:property InvariantGlobalization=true

var root = new DirectoryInfo(args is [var path, ..] ? path : ".");
var options = new EnumerationOptions
{
    RecurseSubdirectories = true,
    IgnoreInaccessible = true,                       // 権限のない場所は飛ばす
    AttributesToSkip = FileAttributes.ReparsePoint,  // シンボリックリンクはたどらない
};

var folders = root.EnumerateFiles("*", options)
    .GroupBy(f => Path.GetRelativePath(root.FullName, f.FullName)
        .Split(Path.DirectorySeparatorChar) switch
    {
        [var top, var sub, _, ..] => $"{top}/{sub}",  // src/lib/a.txt
        [var top, _] => top,                          // src/a.txt
        _ => "(直下)",                                // a.txt
    })
    .Select(g => (Name: g.Key, Bytes: g.Sum(f => f.Length), Files: g.Count()))
    .OrderByDescending(d => d.Bytes)
    .ToList();

var max = folders is [var first, ..] ? first.Bytes : 1;
foreach (var (name, bytes, files) in folders.Take(5))
{
    var bar = new string('#', (int)(20 * bytes / Math.Max(max, 1)));
    Console.WriteLine($"{Human(bytes),8} {files,6:N0} 個 {bar,-20} {name}");
}
Console.WriteLine($"合計 {Human(folders.Sum(d => d.Bytes))}");

static string Human(long bytes) => bytes switch
{
    >= 1L << 30 => $"{bytes / (double)(1L << 30):F1} GB",
    >= 1L << 20 => $"{bytes / (double)(1L << 20):F1} MB",
    _ => $"{bytes / 1024.0:F1} KB",
};
```

作っている間は `dotnet run`、配るときは `dotnet publish` を使います。発行には、clang などの C コンパイラも要ります。

```sh
dotnet run big-dirs.cs node_modules
dotnet publish big-dirs.cs -o out      # out/big-dirs（1.5 MB）ができる
./out/big-dirs node_modules
```

```text
 98.3 MB  2,262 個 #################### devicon/icons
 45.8 MB     63 個 #########            vite/node_modules
 35.5 MB  1,785 個 #######              @fontsource/ibm-plex-sans-jp
 34.2 MB     16 個 ######               lucide-static/font
 23.2 MB    133 個 ####                 typescript/lib
合計 580.3 MB
```

`#:` で始まる行は、`.csproj` に書いていた設定をファイルの中に書くためのものです（.NET 10 以降）。1 ファイルのプログラムを発行すると、既定で Native AOT という方式になり、機械語に変換した実行ファイルができます。上の実行ファイルは 1.5 MB で、ランタイムの入っていない環境でも動き、小さなフォルダーなら起動から終了まで 0.01 秒ほどでした。同じものを `dotnet run` で動かすと、ビルド済みでも 0.3〜0.8 秒かかりました。

機械語なので、OS と CPU ごとに発行し直します。Windows 用は Windows で発行します。また、コンパイル時に使うと分からなかった型は取り除かれるので、文字列の名前からクラスを探すような処理は動きません。その必要があるなら `#:property PublishAot=false` を書き、`--self-contained` を付けて発行します。ランタイムごと入るので、フォルダー全体で約 80 MB になります。

### コルーチンで見張りの動きを台本にする

> 「歩く、待つ、見つけたら追う」を、状態を表す変数なしで上から順に書く。

見張り（G）が行き来し、近づいてきたプレイヤー（P）を見つけて追いかける様子を、0.1 秒を 1 コマとして動かします。`guard.cs` として保存します。

```csharp
using System.Collections;

const float Delta = 0.1f;                               // 1 コマの秒数
Actor guard = new('G', 0), player = new('P', 14);
var scripts = new List<Stack<IEnumerator>> { new([Patrol(guard)]), new([Walk(player, 6, 2f)]) };

for (var frame = 0; scripts.Count > 0; frame++)
{
    foreach (var calls in scripts)
        while (calls.TryPeek(out var script))
        {
            if (!script.MoveNext()) calls.Pop();        // 終わったら、呼んだ側の台本へ戻る
            else if (script.Current is IEnumerator inner) calls.Push(inner);
            else break;                                 // このコマの分はここまで
        }
    scripts.RemoveAll(calls => calls.Count == 0);
    if (frame % 3 != 0) continue;

    var row = new string('.', 16).ToCharArray();
    foreach (var a in new[] { player, guard }) row[(int)MathF.Round(a.X)] = a.Mark;
    Console.WriteLine($"{frame * Delta:F1} 秒 {new string(row)} {guard.Say}");
}

IEnumerator Patrol(Actor self)                          // 見張りの台本
{
    while (player.X - self.X > 6)
    {
        yield return Walk(self, self.X < 1 ? 3 : 0, 0.5f);   // 歩き終わるまで待つ
        yield return Wait(0.2f);
    }
    self.Say = "見つけた";
    yield return Wait(0.5f);
    yield return Walk(self, player.X - 1, 0.4f);
}

IEnumerator Walk(Actor self, float to, float seconds)
{
    var from = self.X;
    for (var t = Delta; t < seconds; t += Delta)
    {
        self.X = float.Lerp(from, to, t / seconds);
        yield return null;                              // 続きは次のコマで
    }
    self.X = to;
}

IEnumerator Wait(float seconds)
{
    for (var t = 0f; t < seconds; t += Delta) yield return null;
}

class Actor(char mark, float x)
{
    public char Mark => mark;
    public float X { get; set; } = x;
    public string Say { get; set; } = "";
}
```

```sh
dotnet run guard.cs
```

```text
0.0 秒 .G............P.
0.3 秒 ..G.........P...
0.6 秒 ..G........P....
0.9 秒 .G........P.....
1.2 秒 .G.......P......
1.5 秒 ..G.....P.......
1.8 秒 ...G..P......... 見つけた
2.1 秒 ...G..P......... 見つけた
2.4 秒 ....G.P......... 見つけた
```

`yield return` を含むメソッドは、値を渡すたびにその場で止まり、次の `MoveNext()` で続きから動きます。コンパイラが、ローカル変数と「どこまで進んだか」を覚えるクラスに書き換えるためです。止めた位置が残るので、「今は歩き中か待ち時間か」を表す変数を自分で持たなくて済みます。

ゲームエンジンの Unity のコルーチンもこの仕組みで、`StartCoroutine(Patrol(…))` と渡すと、上の `for` の役をエンジンが受け持ちます。待ち時間は `yield return new WaitForSeconds(0.2f)` と書きます。`yield return` を付けずに `Walk(self, 3, 0.5f);` とだけ書くと、台本が作られるだけで 1 行も実行されません。エラーも出ないので、動かないときはまずここを疑います。

## ライブラリと組み合わせる

### ASP.NET Core 11 で型から API を作る

> ラムダの引数と戻り値に型を書き、値の取り出し、検査、JSON への変換を任せる。

.NET SDK に同梱されています。`notes.cs` として保存すれば、プロジェクトを作らずに試せます。

```csharp
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http.HttpResults;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<NoteStore>();      // 引数に NoteStore と書いた処理へ渡される
builder.Services.AddValidation();
var app = builder.Build();

app.MapGet("/notes/{id:int}", Results<Ok<Note>, NotFound> (int id, NoteStore store) =>
    store.Find(id) is { } note ? TypedResults.Ok(note) : TypedResults.NotFound());

app.MapGet("/notes", (NoteStore store, string q = "", int limit = 10) =>
    store.All.Where(n => n.Title.Contains(q)).Take(limit));

app.MapPost("/notes", (NewNote body, NoteStore store) =>
{
    var note = store.Add(body.Title);
    return TypedResults.Created($"/notes/{note.Id}", note);
});
app.Run("http://localhost:5000");

record Note(int Id, string Title);
record NewNote([Required, StringLength(20)] string Title);

class NoteStore
{
    private readonly Lock gate = new();
    public List<Note> All { get; private set; } = [];
    public Note? Find(int id) => All.Find(n => n.Id == id);
    public Note Add(string title)
    {
        lock (gate)
        {
            var note = new Note(All.Count + 1, title);
            All = [.. All, note];                // 読んでいる途中の一覧は書き換えない
            return note;
        }
    }
}
```

```sh
dotnet run notes.cs
curl localhost:5000/notes -H 'Content-Type: application/json' -d '{"title":"買い物"}'
# {"id":1,"title":"買い物"}
curl 'localhost:5000/notes?limit=5'     # [{"id":1,"title":"買い物"}]
curl localhost:5000/notes -H 'Content-Type: application/json' -d '{"title":""}'
# {"title":"One or more validation errors occurred.","status":400,"errors":{"Title":["The Title field is required."]}}
curl -o /dev/null -w '%{http_code}' localhost:5000/notes/9   # 404
```

標準の `HttpListener` では、URL の振り分けも、本文の読み取りも、ステータスコードも自分で書きます。[ASP.NET Core](/entries/aspnet-core/) は、ラムダの引数を見て値の出どころを決めます。URL の `{id}` と同じ名前なら URL から、登録したクラスなら用意したオブジェクトから、その他の `int` や `string` はクエリから、レコードなら本文の JSON からです。戻り値を `Results<Ok<Note>, NotFound>` と書いておくと、それ以外の応答を返すコードはコンパイルできず、OpenAPI の文書を出す設定にすると両方が載ります。

`AddSingleton` の行を忘れると、`NoteStore` は本文の JSON だとみなされ、リクエストが来たときに 500 になります。

```text
System.InvalidOperationException: Body was inferred but the method does not allow inferred body parameters.
…
id                  | Route (Inferred)
store               | Body (Inferred)
```

### EF Core 11 でラムダを SQL にする

> テーブルをクラスとして扱い、検索も更新も C# の式で書いて、型の検査を受ける。

```sh
dotnet add package Microsoft.EntityFrameworkCore.Sqlite   # プロジェクトの場合
```

1 ファイルで試すときは、先頭の `#:package` がその代わりになります。

```csharp
#:package Microsoft.EntityFrameworkCore.Sqlite@11.*
#:property PublishAot=false

using Microsoft.EntityFrameworkCore;

using (var db = new AppDb())
{
    db.Database.EnsureDeleted();                        // 接続先の DB を丸ごと消す（試し用）
    db.Database.EnsureCreated();                        // クラスの形からテーブルを作る
    db.AddRange(
        new Tool { Name = "Vite", Stars = 70_000,
                   Tags = [new() { Name = "js" }, new() { Name = "build" }] },
        new Tool { Name = "SWC", Stars = 31_000, Tags = [new() { Name = "build" }] },
        new Tool { Name = "nvm", Stars = 80_000 });
    db.SaveChanges();
}

using (var db = new AppDb())
{
    var tag = "build";
    var query = db.Tools.Where(t => t.Tags.Any(x => x.Name == tag))
        .OrderByDescending(t => t.Stars).Select(t => new { t.Name, Count = t.Tags.Count });
    Console.WriteLine(query.ToQueryString());           // 送られる SQL
    foreach (var t in query) Console.WriteLine(t);
    // { Name = Vite, Count = 2 }
    // { Name = SWC, Count = 1 }

    var swc = db.Tools.Single(t => t.Name == "SWC");
    swc.Stars += 500;                                   // 代入だけしておけば…
    Console.WriteLine(db.SaveChanges());                // 1（変わった列だけの UPDATE が 1 件送られる）
    Console.WriteLine(swc.Tags.Count);                  // 0（本当は 1 件ある）
    Console.WriteLine(db.Tools.Include(t => t.Tags).Single(t => t.Id == swc.Id).Tags.Count);  // 1
}

class Tool
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public int Stars { get; set; }
    public List<Tag> Tags { get; set; } = [];
}
class Tag { public int Id { get; set; } public required string Name { get; set; } }

class AppDb : DbContext
{
    public DbSet<Tool> Tools => Set<Tool>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseSqlite("Data Source=ef-demo.db");
}
```

```sql
.param set @tag 'build'
SELECT "t"."Name", (
    SELECT COUNT(*)
    FROM "Tag" AS "t1"
    WHERE "t"."Id" = "t1"."ToolId") AS "Count"
FROM "Tools" AS "t"
WHERE EXISTS (
    SELECT 1
    FROM "Tag" AS "t0"
    WHERE "t"."Id" = "t0"."ToolId" AND "t0"."Name" = @tag)
ORDER BY "t"."Stars" DESC
```

`db.Tools` の型は `IQueryable<Tool>` で、`Where` はラムダを実行できるコードではなく式の構造（式木）として受け取ります。それを SQL に訳すので、全件を読み込まずに、絞り込みも件数の計算もデータベースの中で済みます。ADO.NET を直接使うと、SQL の文字列と `reader.GetString(0)` のような取り出しを自分で書き、列名の間違いは実行するまで分かりません。

関連する行は、`Include` で頼まない限り読みません。`Tags` が空の `List` のままになるだけで、エラーは出ません。SQL に訳せない自作のメソッドを `Where` に入れると、`could not be translated` という例外になります。`AsEnumerable()` を挟めば動きますが、そこから先は全件を読んで C# で処理します。

### Blazor でブラウザの画面を C# で書く

> 入力に反応する画面を、JavaScript を書かずに C# の変数とメソッドだけで動かす。

```sh
dotnet new blazor -o Picker --interactivity Server --empty
cd Picker && dotnet watch
```

`Components/Pages/Home.razor` を次の内容に置き換えます。

```razor
@page "/"
@rendermode InteractiveServer

<input @bind="query" @bind:event="oninput" placeholder="絞り込み" />
<ul>
    @foreach (var tool in Found)
    {
        <li @key="tool.Name">
            <button @onclick="() => Toggle(tool)">
                @(picked.Contains(tool) ? "★" : "☆") @tool.Name
            </button>
            @tool.Stars.ToString("N0")
        </li>
    }
</ul>
@if (picked is { Count: > 0 })
{
    <p>@picked.Count 件を選択中（合計 @picked.Sum(t => t.Stars).ToString("N0")）</p>
}

@code {
    record Tool(string Name, int Stars);

    readonly Tool[] tools = [new("Vite", 70_000), new("Vitest", 14_000), new("ESLint", 26_000)];
    readonly HashSet<Tool> picked = [];
    string query = "";

    IEnumerable<Tool> Found =>
        tools.Where(t => t.Name.Contains(query, StringComparison.OrdinalIgnoreCase))
             .OrderBy(t => t.Name);

    void Toggle(Tool tool)
    {
        if (!picked.Remove(tool)) picked.Add(tool);
    }
}
```

`vi` と入力して Vite のボタンを押すと、次の表示になります。

```text
☆ ESLint 26,000   ☆ Vite 70,000   ☆ Vitest 14,000      （最初）
☆ Vite 70,000   ☆ Vitest 14,000                          （vi と入力）
★ Vite 70,000   ☆ Vitest 14,000   1 件を選択中（合計 70,000）
```

`.razor` は HTML の中に C# を書くファイルで、`@` のあとが C# の式になります。`@bind` は入力欄と変数をつなぎ、`@onclick` のメソッドが終わると、[Blazor](/entries/blazor/) が画面を計算し直して、変わった部分だけを差し替えます。`InteractiveServer` では C# はサーバーで動き、クリックと画面の差分が WebSocket を行き来します。そのためデータベースも直接読めますが、通信が切れると操作できません。`InteractiveWebAssembly` にすると、.NET のランタイムごとブラウザに送って中で動かします。

`@rendermode` の行がないと、最初の HTML だけが送られます。画面は同じに見えるのに、ボタンを押しても何も起きず、エラーも出ません。

### xUnit v3 で期限切れをテストする

> 日付が変わる瞬間の動きを、時計を差し替えて確かめる。

xUnit v3 のテストはそれ自体が実行ファイルなので、1 ファイルでも動きます。`coupon-tests.cs` として保存します。

```csharp
#:package xunit.v3@4.*

using Xunit;

public class CouponTests
{
    private readonly Clock clock = new();                 // テスト 1 件ごとに作り直される
    private readonly Coupon coupon;

    public CouponTests() => coupon = new("SPRING", 10, new(2026, 4, 1), clock);

    [Theory]
    [InlineData("2026-03-31T14:59:59Z", 900)]             // 日本時間 3/31 23:59:59
    [InlineData("2026-03-31T15:00:00Z", 1000)]            // 日本時間 4/1 0:00:00
    public void 期限の前日まで割り引く(string now, int expected)
    {
        clock.Now = DateTimeOffset.Parse(now);
        Assert.Equal(expected, coupon.Apply(1000));
    }

    [Fact]
    public void 二度は使えない()
    {
        coupon.Apply(1000);
        var error = Assert.Throws<InvalidOperationException>(() => coupon.Apply(1000));
        Assert.Contains("SPRING", error.Message);
    }
}

class Clock : TimeProvider
{
    public DateTimeOffset Now { get; set; } = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    public override DateTimeOffset GetUtcNow() => Now;
}

class Coupon(string code, int percent, DateOnly expires, TimeProvider time)
{
    private bool used;
    public int Apply(int price)
    {
        if (used) throw new InvalidOperationException($"{code} は使用済み");
        used = true;
        var today = DateOnly.FromDateTime(time.GetUtcNow().ToOffset(TimeSpan.FromHours(9)).Date);
        return today < expires ? price * (100 - percent) / 100 : price;
    }
}
```

```sh
dotnet run coupon-tests.cs
```

`today < expires` を `<=` と書き間違えたときの出力です（要点のみ）。

```text
CouponTests.期限の前日まで割り引く(now: "2026-03-31T15:00:00Z", expected: 1000) [FAIL]
  Assert.Equal() Failure: Values differ
  Expected: 1000
  Actual:   900
coupon-tests  Total: 3, Errors: 0, Failed: 1, Skipped: 0, Not Run: 0
```

`[Fact]` はテスト 1 件、`[Theory]` は `[InlineData]` の行数だけ引数を変えて繰り返すテストです。xUnit は 1 件ごとに `CouponTests` を新しく作るので、準備はコンストラクターに書き、`used` のような状態は次のテストに残りません。逆に、フィールドに入れた値を別のテストから読むこともできません。

`DateTime.Now` を直接読むコードは、4 月 1 日になるまで試せません。標準の `TimeProvider` を引数で受け取り、本番では `TimeProvider.System` を渡します。プロジェクトに分けるときは `<OutputType>Exe</OutputType>` にしたテスト用プロジェクトに `xunit.v3` を入れます。.NET 11 の `dotnet new xunit` のひな形は、1 つ前の xUnit 2 を使います。
