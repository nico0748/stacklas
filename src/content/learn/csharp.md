---
intro: C# の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは 1 ファイルで完結するので、app.cs などに保存して dotnet run app.cs でそのまま実行できます（プロジェクトファイル不要）。
requires: .NET 10 SDK 以降（C# 14 の拡張メンバーと、.cs ファイル単体の実行を使うため。.NET 10 は LTS）
playground: https://dotnetfiddle.net/
resources:
  - { label: C# のドキュメント（Microsoft Learn・日本語）, url: https://learn.microsoft.com/ja-jp/dotnet/csharp/ }
  - { label: C# の新機能, url: https://learn.microsoft.com/ja-jp/dotnet/csharp/whats-new/ }
  - { label: .NET API ブラウザー, url: https://learn.microsoft.com/ja-jp/dotnet/api/ }
  - { label: NuGet Gallery, url: https://www.nuget.org/ }
---

### はじめの一歩

`hello.cs` を作って実行します。ファイルの先頭に処理をそのまま書ける「トップレベルステートメント」が使えるので、`Main` メソッドやクラスを書く必要はありません。

```csharp
Console.WriteLine("Hello, World!");
var name = "C#";
Console.WriteLine($"こんにちは、{name} さん");
```

```sh
dotnet run hello.cs          # .NET 10 以降: 1 ファイルをそのまま実行
dotnet new console -o MyApp  # プロジェクト（MyApp.csproj）を作る
cd MyApp && dotnet run       # プロジェクトをビルドして実行
```

文末には `;` が必要で、ブロックは `{}` で囲みます。メソッド名や型名は `PascalCase`、ローカル変数は `camelCase` で書くのが慣習です。

### 変数と基本の型

変数には型があり、`var` で右辺から推論できます。金額のように誤差を出したくない計算には `decimal` を使います。

```csharp
int count = 3;               // 32 ビット整数
long big = 10_000_000_000;   // 64 ビット整数（_ で桁区切り）
double ratio = 1.5;          // 浮動小数点数
decimal price = 0.1m + 0.2m; // 10 進数（お金の計算向け。末尾に m）
bool ok = true;
char initial = 'C';
var title = "Stacklas";      // string と推論される
const int Max = 100;         // コンパイル時定数

Console.WriteLine($"{7 / 2} {7.0 / 2} {7 % 2}");  // 3 3.5 1
Console.WriteLine(0.1 + 0.2);                      // 0.30000000000000004
Console.WriteLine(price);                          // 0.3
Console.WriteLine((int)3.99);                      // 3（キャストは切り捨て）
Console.WriteLine(int.Parse("42") + 1);            // 43
Console.WriteLine(int.TryParse("abc", out var n)); // False（失敗しても例外にならない）

int? maybe = null;                                 // ? を付けると null を持てる
Console.WriteLine(maybe ?? -1);                    // -1（null のときの既定値）
Console.WriteLine($"{count} {big} {ratio} {ok} {initial} {title} {Max} {n}");
// 3 10000000000 1.5 True C Stacklas 100 0
```

### 文字列と補間

`$"..."` の中に `{式}` を書くと値を埋め込めます（文字列補間）。`:N2` のように書式も指定できます。`"""` で囲む生文字列リテラルは、エスケープなしで複数行を書けます。

```csharp
var lang = "csharp";
Console.WriteLine($"{lang.ToUpper()} は {lang.Length} 文字");    // CSHARP は 6 文字
Console.WriteLine($"{3.14159:F2}|{42,5}|{"ab",-4}|{1234567:N0}"); // 3.14|   42|ab  |1,234,567

Console.WriteLine(string.Join("-", ["a", "b", "c"]));       // a-b-c
Console.WriteLine("a,b,c".Split(',').Length);               // 3
Console.WriteLine("  hi  ".Trim() + "!");                   // hi!
Console.WriteLine($"{lang.Contains("sh")} {lang[1..3]} {lang[^1]}"); // True sh p（範囲と末尾からの位置）
Console.WriteLine(lang.Replace("c", "C").StartsWith("Cs")); // True
Console.WriteLine("abc" == "ABC".ToLower());                // True（== で中身を比較）

var path = @"C:\tools\app";                                 // @ で \ をそのまま書ける
var name = "Ann";
var json = $$"""
    {
      "name": "{{name}}",
      "path": "C:\\tools"
    }
    """;                                                    // $$ なら {{式}} で埋め込み、{ } はそのまま
Console.WriteLine(path);
Console.WriteLine(json);

var sb = new System.Text.StringBuilder();                   // 繰り返し連結するときは StringBuilder
for (var i = 0; i < 3; i++) sb.Append(i).Append(',');
Console.WriteLine(sb);                                      // 0,1,2,
```

### 条件分岐とループ

`if` / `for` / `while` は C 言語と同じ形です。`switch` 式とパターンを組み合わせると、条件分岐を短く書けます。

```csharp
var score = 72;
if (score >= 80)
{
    Console.WriteLine("A");
}
else if (score >= 60)
{
    Console.WriteLine("B");
}
else
{
    Console.WriteLine("C");
}

var grade = score switch            // switch 式
{
    >= 80 => "A",                   // 関係パターン
    >= 60 and < 80 => "B",          // and / or / not で組み合わせ
    _ => "C",                       // _ はそれ以外すべて
};
Console.WriteLine(grade);           // B

var day = "sat";
Console.WriteLine(day is "sat" or "sun" ? "週末" : "平日"); // 週末

for (var i = 0; i < 3; i++)
{
    Console.Write($"{i} ");         // 0 1 2
}
Console.WriteLine();

foreach (var fruit in new[] { "apple", "banana" })
{
    Console.WriteLine(fruit);
}

var k = 0;
while (k < 3) k++;
Console.WriteLine(k);               // 3

foreach (var (i, fruit) in new[] { "x", "y" }.Index()) // .NET 9 以降: 番号付きで回す
{
    Console.WriteLine($"{i}: {fruit}");                 // 0: x / 1: y
}
```

### メソッドとローカル関数

トップレベルステートメントの中では、メソッドを「ローカル関数」として書けます。引数には既定値を付けられ、呼び出し側は名前付きで渡せます。

```csharp
Console.WriteLine(Add(1, 2));                       // 3
Console.WriteLine(Greet("Ann"));                    // こんにちは、Ann さん
Console.WriteLine(Greet("Bob", greeting: "やあ"));  // やあ、Bob さん
Console.WriteLine(Sum(4, 5, 6));                    // 15

var (q, r) = DivMod(17, 5);                         // タプルで複数の値を返す
Console.WriteLine($"{q} {r}");                      // 3 2

if (TryHalf(10, out var half))                      // out 引数で結果を受け取る
{
    Console.WriteLine(half);                        // 5
}

var x = 10;
Double(ref x);                                      // ref で参照渡し
Console.WriteLine(x);                               // 20

int Add(int a, int b) => a + b;                     // 式形式（=>）の本体

string Greet(string name, string greeting = "こんにちは") => $"{greeting}、{name} さん";

int Sum(params int[] nums) => nums.Sum();           // 可変長引数

(int Quotient, int Remainder) DivMod(int a, int b) => (a / b, a % b);

bool TryHalf(int value, out int result)
{
    result = value / 2;
    return value % 2 == 0;
}

void Double(ref int v) => v *= 2;
```

### 配列とコレクション

可変長のリストは `List<T>`、キーと値の組は `Dictionary<TKey, TValue>`、重複なしの集合は `HashSet<T>` です。C# 12 からは `[1, 2, 3]` の形（コレクション式）でまとめて初期化できます。

```csharp
int[] arr = [3, 1, 2];                 // コレクション式
Array.Sort(arr);
Console.WriteLine(string.Join(",", arr) + $" 長さ {arr.Length}"); // 1,2,3 長さ 3

List<int> nums = [3, 1, 2];
nums.Add(5);
nums.Sort();
Console.WriteLine($"[{string.Join(", ", nums)}] {nums.Count} {nums[0]} {nums[^1]}"); // [1, 2, 3, 5] 4 1 5
Console.WriteLine($"{nums.Contains(3)} {nums.IndexOf(5)}");                         // True 3
int[] more = [0, .. nums, 9];          // .. で展開（スプレッド）
Console.WriteLine(string.Join(",", more));                                          // 0,1,2,3,5,9

var ages = new Dictionary<string, int> { ["Ann"] = 20, ["Bob"] = 30 };
ages["Cid"] = 40;                      // 追加・上書き
ages.Remove("Bob");
Console.WriteLine(ages.TryGetValue("Dan", out var age) ? age : -1); // -1
Console.WriteLine(ages.GetValueOrDefault("Ann"));                  // 20
foreach (var (key, value) in ages)     // KeyValuePair を分解して受け取る
{
    Console.WriteLine($"{key}: {value}");
}

var tags = new HashSet<string> { "dotnet", "csharp", "dotnet" };
Console.WriteLine(tags.Count);         // 2

IReadOnlyList<string> fixedList = ["a", "b"]; // 読み取り専用として渡す
Console.WriteLine(fixedList[1]);       // b
```

`Dictionary` の列挙順は保証されません。キー順に並べたいときは `SortedDictionary` を使うか、LINQ の `OrderBy` で並べ替えます。

### クラス・レコード・構造体

クラスはプロパティ（`get` / `set`）とメソッドを持ちます。値を運ぶだけの型は `record` にすると、値による比較・`ToString`・`with` 式によるコピーが自動で付きます。

```csharp
var acc = new Account("Ann");
acc.Deposit(500);
Console.WriteLine(acc);                         // Ann: 500 円

Account s = new SavingsAccount("Bob");
s.Deposit(100);
Console.WriteLine(s.Balance);                   // 110（override したメソッドが呼ばれる）

var p = new Point(3, 4);
var moved = p with { Y = 10 };                  // 一部だけ変えたコピー
Console.WriteLine($"{p} {moved} {p == new Point(3, 4)}"); // Point { X = 3, Y = 4 } Point { X = 3, Y = 10 } True

var v = new Vec(1, 2);
Console.WriteLine(v.Length);                    // 2.23606797749979

class Account(string owner)                     // プライマリコンストラクター
{
    public string Owner { get; } = owner;       // 読み取り専用プロパティ
    public decimal Balance { get; private set; } // 外からは書き換えられない

    public virtual void Deposit(decimal amount)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(amount);
        Balance += amount;
    }

    public override string ToString() => $"{Owner}: {Balance} 円";
}

class SavingsAccount(string owner) : Account(owner) // 継承（基底クラスは 1 つだけ）
{
    public override void Deposit(decimal amount) => base.Deposit(amount + 10);
}

record Point(int X, int Y);                     // 1 行で不変のデータ型

readonly struct Vec(double x, double y)         // 構造体は値型（コピーで渡る）
{
    public double Length => Math.Sqrt(x * x + y * y);
}
```

トップレベルステートメントを使うファイルでは、型の宣言はステートメントの後ろに書きます。アクセス修飾子は `public`・`internal`（同じアセンブリ）・`protected`・`private` などがあります。

### インターフェースとパターンマッチ

インターフェースは「できること」の約束で、クラスは複数のインターフェースを実装できます。`switch` 式では型やプロパティの形で分岐できます。

```csharp
List<IShape> shapes = [new Circle(1), new Rect(3, 4), new Rect(2, 2)];
foreach (var s in shapes)
{
    Console.WriteLine($"{s.Name}: {s.Area():F2}"); // 円: 3.14 / 長方形: 12.00 / 長方形: 4.00
}

Console.WriteLine(Describe(new Rect(2, 2)));     // 正方形 2
Console.WriteLine(Describe(new Circle(0)));      // 点
Console.WriteLine(Describe(42));                 // 整数 42
Console.WriteLine(Describe(null));               // null

if (shapes[1] is Rect { W: > 2 } wide)           // 型とプロパティを同時に確認
{
    Console.WriteLine($"幅 {wide.W}");            // 幅 3
}

string Describe(object? o) => o switch
{
    Rect { W: var w, H: var h } when w == h => $"正方形 {w}", // プロパティパターン + when
    Circle(0) => "点",                                         // 位置パターン（record を分解）
    IShape shape => shape.Name,
    int i => $"整数 {i}",
    null => "null",
    _ => "その他",
};

interface IShape
{
    string Name { get; }
    double Area();
}

record Circle(double R) : IShape
{
    public string Name => "円";
    public double Area() => Math.PI * R * R;
}

record Rect(double W, double H) : IShape
{
    public string Name => "長方形";
    public double Area() => W * H;
}
```

### null 許容参照型

新しいプロジェクトでは null 許容参照型が有効で、`string` は null にならない型、`string?` は null かもしれない型として扱われます。null かもしれない値をそのまま使うと、コンパイラが警告を出します。

```csharp
string? FindEmail(string user) => user == "ann" ? "ann@example.com" : null;

string? email = FindEmail("bob");
Console.WriteLine(email?.Length);              // 空行（email が null なので式全体が null）
Console.WriteLine(email ?? "未登録");          // 未登録
Console.WriteLine(email?.ToUpper() ?? "なし"); // なし

email ??= "default@example.com";               // null のときだけ代入
Console.WriteLine(email);                      // default@example.com

if (FindEmail("ann") is string found)          // null でなければ変数に取り出す
{
    Console.WriteLine(found.Length);           // 15
}

var user = new User();
user.Profile?.Nickname = "あん";               // C# 14: Profile が null なら代入しない
Console.WriteLine(user.Profile is null);       // True

class User { public Profile? Profile { get; set; } }
class Profile { public string Nickname { get; set; } = ""; }
```

### 例外処理

失敗は例外で知らせ、`try` / `catch` / `finally` で受け止めます。`when` で条件を付けて捕まえることもできます。

```csharp
foreach (var text in new[] { "8080", "http", "70000" })
{
    try
    {
        Console.WriteLine($"ポート {ParsePort(text)}");
    }
    catch (FormatException)
    {
        Console.WriteLine($"数値ではありません: {text}");
    }
    catch (ConfigException e) when (e.Port > 65535) // 例外フィルター
    {
        Console.WriteLine($"範囲外: {e.Message}");
    }
    finally
    {
        Console.WriteLine($"-- {text} を処理");
    }
}

using (var writer = new StringWriter())          // using で Dispose（後片付け）を保証
{
    writer.Write("後片付けされる");
    Console.WriteLine(writer.ToString());
}

int ParsePort(string text)
{
    var port = int.Parse(text);                  // 数値でなければ FormatException
    if (port is <= 0 or > 65535)
        throw new ConfigException($"{port} は使えません", port);
    return port;
}

class ConfigException(string message, int port) : Exception(message)
{
    public int Port { get; } = port;
}
```

ファイルや接続のように後片付けが要るオブジェクトは `IDisposable` を実装しています。`using var f = File.OpenRead(path);` と宣言すれば、スコープを抜けるときに自動で閉じられます。

### ラムダ式と LINQ

`x => x * 2` の形のラムダ式で、処理を値として渡せます。LINQ（`System.Linq`）のメソッドをつなげると、コレクションの絞り込み・変換・集計を宣言的に書けます。

```csharp
int[] nums = [1, 2, 3, 4, 5];
Console.WriteLine(string.Join(",", nums.Select(n => n * 2)));    // 2,4,6,8,10
Console.WriteLine(string.Join(",", nums.Where(n => n % 2 == 0))); // 2,4
Console.WriteLine($"{nums.Sum()} {nums.Average()} {nums.Max()}"); // 15 3 5
Console.WriteLine(nums.Aggregate(1, (acc, n) => acc * n));       // 120
Console.WriteLine($"{nums.Any(n => n > 4)} {nums.All(n => n > 0)}"); // True True

Tool[] tools =
[
    new("nuget", "csharp", 1_500),
    new("roslyn", "csharp", 20_000),
    new("fsharp", "fsharp", 4_000),
];

var popular = tools
    .Where(t => t.Lang == "csharp")
    .OrderByDescending(t => t.Stars)      // スター数の多い順
    .Select(t => t.Name);
Console.WriteLine(string.Join(", ", popular)); // roslyn, nuget

foreach (var g in tools.GroupBy(t => t.Lang).OrderBy(g => g.Key))
{
    Console.WriteLine($"{g.Key}: {g.Count()}"); // csharp: 2 / fsharp: 1
}

Console.WriteLine(tools.FirstOrDefault(t => t.Stars > 100_000)?.Name ?? "なし"); // なし
Console.WriteLine(tools.CountBy(t => t.Lang).First());                           // [csharp, 2]

Func<int, int> twice = x => x * 2;        // 引数と戻り値の型を持つデリゲート
Action<string> log = msg => Console.WriteLine($"[log] {msg}");
log($"{twice(21)}");                      // [log] 42

record Tool(string Name, string Lang, int Stars);
```

`Where` や `Select` は結果が必要になるまで実行されません（遅延実行）。何度も使う結果は `ToList()` や `ToArray()` で確定させておきます。

### ジェネリクスと拡張メンバー

`<T>` で型をパラメータにすると、型安全なまま使い回せるクラスやメソッドを書けます。`where` 句で使える型を制約します。

```csharp
var stack = new Stack<string>();
stack.Push("a");
stack.Push("b");
Console.WriteLine(stack.Pop() + stack.Pop());               // ba

Console.WriteLine(Max([3, 9, 4]));                          // 9
Console.WriteLine(Max(["go", "java", "c"]));                // java
Console.WriteLine(Total([1.5, 2.5]));                       // 4
Console.WriteLine(Total([1, 2, 3]));                        // 6

T Max<T>(IEnumerable<T> items) where T : IComparable<T>     // 比較できる型だけ
{
    var best = items.First();
    foreach (var x in items)
        if (x.CompareTo(best) > 0) best = x;
    return best;
}

T Total<T>(IEnumerable<T> items) where T : System.Numerics.INumber<T> // 数値型なら何でも
{
    var sum = T.Zero;
    foreach (var x in items) sum += x;
    return sum;
}

class Stack<T>
{
    private readonly List<T> _items = [];
    public void Push(T item) => _items.Add(item);
    public T Pop()
    {
        var last = _items[^1];
        _items.RemoveAt(_items.Count - 1);
        return last;
    }
}
```

C# のジェネリクスは実行時にも型情報が残るので、`List<int>` は `int` をそのまま（箱詰めせずに）格納でき、`typeof(T)` で型も調べられます。

拡張メンバーを使うと、既存の型に、型を書き換えずにメソッドやプロパティを足せます。C# 14 の `extension` ブロックでは、拡張メソッドに加えて拡張プロパティも定義できます。LINQ もこの仕組みで作られています。

```csharp
Console.WriteLine("  ".IsBlank);            // True
Console.WriteLine("hello".Shout());         // HELLO!
Console.WriteLine("dotnet".Truncate(3));    // dot…

int[] scores = [70, 85, 90];
Console.WriteLine(scores.Mean);             // 81.66666666666667

static class StringExtensions
{
    extension(string s)                     // string に対する拡張（C# 14）
    {
        public bool IsBlank => string.IsNullOrWhiteSpace(s); // 拡張プロパティ
        public string Shout() => s.ToUpper() + "!";
    }

    public static string Truncate(this string s, int max) => // 従来の拡張メソッド
        s.Length <= max ? s : s[..max] + "…";
}

static class SequenceExtensions
{
    extension(IEnumerable<int> source)
    {
        public double Mean => source.Average();
    }
}
```

### async / await

時間のかかる I/O は `async` メソッドと `await` で書きます。待っている間スレッドを手放すので、Web サーバーや GUI が止まりません。

```csharp
using System.Diagnostics;

var sw = Stopwatch.StartNew();
var results = await Task.WhenAll(FetchAsync("A", 300), FetchAsync("B", 200), FetchAsync("C", 100));
Console.WriteLine(string.Join(", ", results));        // A 完了, B 完了, C 完了
Console.WriteLine(sw.ElapsedMilliseconds < 600);      // True（並行に待つので約 0.3 秒）

using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(50));
try
{
    await Task.Delay(1000, cts.Token);                // 50 ミリ秒でキャンセル
}
catch (OperationCanceledException)
{
    Console.WriteLine("タイムアウト");
}

await foreach (var n in CountAsync(3))               // 非同期ストリーム
{
    Console.Write($"{n} ");                          // 1 2 3
}
Console.WriteLine();

async Task<string> FetchAsync(string name, int ms)
{
    await Task.Delay(ms);                            // I/O 待ちのつもり
    return $"{name} 完了";
}

async IAsyncEnumerable<int> CountAsync(int max)
{
    for (var i = 1; i <= max; i++)
    {
        await Task.Delay(10);
        yield return i;
    }
}
```

`async void` は例外を受け止められないので、イベントハンドラー以外では `Task` を返すようにします。`.Result` や `.Wait()` で同期的に待つとデッドロックの原因になります。

### 名前空間とプロジェクト

型は名前空間（`namespace`）で整理します。複数ファイルのプログラムは `.csproj` を持つプロジェクトとして管理し、ライブラリは NuGet から追加します。

```sh
dotnet new sln -n Shop                      # ソリューション（複数プロジェクトの束）
dotnet new classlib -o Shop.Core            # ライブラリ
dotnet new console -o Shop.App
dotnet sln add Shop.Core Shop.App
dotnet add Shop.App reference Shop.Core     # プロジェクト参照
dotnet add Shop.App package Humanizer       # NuGet パッケージを追加
```

```csharp
// Shop.Core/Greeter.cs
namespace Shop.Core;                        // ファイルスコープの名前空間

public static class Greeter                 // public でほかのプロジェクトから見える
{
    public static string Hello(string name) => $"こんにちは、{Capitalize(name)}";

    private static string Capitalize(string s) => char.ToUpper(s[0]) + s[1..];
}
```

```csharp
// Shop.App/Program.cs
using Shop.Core;                            // 名前空間を取り込む

Console.WriteLine(Greeter.Hello("ann"));    // こんにちは、Ann
```

新しいプロジェクトでは `System` や `System.Linq` などよく使う名前空間が暗黙に `using` されています（ImplicitUsings）。

### よく使う標準ライブラリ

JSON は `System.Text.Json`、ファイルは `System.IO`、日時は `DateTime` / `DateOnly` / `TimeSpan` で扱えます。JSON の変換コードはソースジェネレーターでコンパイル時に作らせるのが今の定番です（`dotnet run app.cs` の単体ファイル実行はネイティブ AOT 前提のため、リフレクション方式の `JsonSerializer.Serialize(obj)` は実行時エラーになります）。

```csharp
using System.Text.Json;
using System.Text.Json.Serialization;

var json = JsonSerializer.Serialize(new User("Ann", 20, ["dotnet"]), AppJson.Default.User);
Console.WriteLine(json);                                 // {"name":"Ann","age":20,"tags":["dotnet"]}

var user = JsonSerializer.Deserialize("""{"name":"Bob","age":30,"tags":[]}""", AppJson.Default.User);
Console.WriteLine($"{user?.Name} {user?.Age}");          // Bob 30

var date = new DateOnly(2026, 4, 1);
Console.WriteLine($"{date.AddDays(7):yyyy-MM-dd} {date.DayOfWeek}");   // 2026-04-08 Wednesday
Console.WriteLine(TimeSpan.FromMinutes(135));                          // 02:15:00
Console.WriteLine((new DateOnly(2026, 12, 25).DayNumber - date.DayNumber)); // 268

var path = Path.Combine(Path.GetTempPath(), "note.txt");
File.WriteAllLines(path, ["1 行目", "2 行目"]);
foreach (var line in File.ReadLines(path))               // 1 行ずつ読む
{
    Console.WriteLine(line);
}
Console.WriteLine(Path.GetExtension(path));              // .txt

Console.WriteLine($"{Math.Max(3, 7)} {Math.Round(2.5)} {Math.Abs(-4)}"); // 7 2 4（Round は偶数丸め）
Console.WriteLine(Guid.NewGuid().ToString().Length);    // 36

record User(string Name, int Age, string[] Tags);

[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
[JsonSerializable(typeof(User))]
partial class AppJson : JsonSerializerContext;           // 変換コードをコンパイル時に生成
```

HTTP は `HttpClient` で呼び出します。

```csharp
using var http = new HttpClient();
var html = await http.GetStringAsync("https://example.com/");
Console.WriteLine(html.Length);                          // 本文の文字数
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示するメソッド `TopWords(string text, int n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```csharp
using System.Text.RegularExpressions;

foreach (var (word, count) in TopWords("The cat and the hat. The END and the start", 3))
{
    Console.WriteLine($"{word}: {count}");
}
// the: 4
// and: 2
// cat: 1

IEnumerable<(string Word, int Count)> TopWords(string text, int n) =>
    Regex.Matches(text.ToLowerInvariant(), "[a-z']+")
        .Select(m => m.Value)
        .CountBy(w => w)                                // 単語ごとの回数（.NET 9 以降）
        .OrderByDescending(p => p.Value)                // 回数の多い順
        .ThenBy(p => p.Key, StringComparer.Ordinal)     // 同数なら辞書順
        .Take(n)
        .Select(p => (p.Key, p.Value));
```

</details>
