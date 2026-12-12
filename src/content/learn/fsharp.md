---
intro: F# の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは .fsx（F# スクリプト）ファイルに保存して dotnet fsi ファイル名 で実行できます。.NET SDK に F# が同梱されているので、追加のインストールは要りません。
requires: .NET 8 SDK 以降（F# 8 以降。最新は .NET 11 の F# 11）
playground: https://try.fsharp.org/
resources:
  - { label: F# のドキュメント（Microsoft Learn・日本語）, url: https://learn.microsoft.com/ja-jp/dotnet/fsharp/ }
  - { label: F# 言語リファレンス, url: https://learn.microsoft.com/ja-jp/dotnet/fsharp/language-reference/ }
  - { label: FSharp.Core API リファレンス, url: https://fsharp.github.io/fsharp-core-docs/ }
  - { label: F# for Fun and Profit, url: https://fsharpforfunandprofit.com/ }
---

### はじめの一歩

`hello.fsx` を作って実行します。F# スクリプトは上から順に実行され、`printfn` で表示します。

```fsharp
printfn "Hello, World!"
let name = "F#"
printfn $"こんにちは、{name} さん"
printfn "%d + %d = %d" 1 2 (1 + 2)   // 1 + 2 = 3（型付きの書式指定）
```

```sh
dotnet fsi hello.fsx                # スクリプトを実行
dotnet fsi                          # 対話モード（式の最後に ;; を付けて評価）
dotnet new console -lang F# -o App  # プロジェクトを作る
```

ブロックはインデント（スペース）で表し、`{}` や文末の `;` は使いません。関数の呼び出しは `f x y` のようにかっこなし・空白区切りで書きます。

### 値と基本の型

`let` で名前に値を結び付けます。値は既定で変更できず、変更したいときだけ `mutable` を付けます。型は推論されますが、静的に型付けされているので型の違う値を混ぜるとコンパイルエラーになります。

```fsharp
let count = 3              // int
let big = 10_000_000_000L  // int64
let price = 1.5            // float（倍精度）
let money = 0.1m + 0.2m    // decimal
let ok = true
let initial = 'F'          // char
let title: string = "Stacklas" // 型を明示する書き方

let mutable total = 0      // 変更できる値
total <- total + count     // 代入は <-

printfn "%d %d %d %g" (7 / 2) (7 % 2) (pown 2 10) (7.0 / 2.0) // 3 1 1024 3.5
printfn "%g" (float count * price)   // 4.5（int と float は自動で変換されない）
printfn "%d" (int 3.99)              // 3
printfn "%d" (int "42" + 1)          // 43
printfn "%M" money                   // 0.3
printfn "%A" (big, ok, initial, title, total) // (10000000000L, true, 'F', "Stacklas", 3)
```

`%A` はどんな値でも F# の書き方に近い形で表示するので、デバッグに便利です。

### 文字列と書式

`$"..."` の補間文字列では、`{式}` で値を埋め込みます。`%d` などを前に付けると、型の合わない値を埋め込もうとしたときにコンパイルエラーになります。

```fsharp
let lang = "fsharp"
printfn $"{lang.ToUpper()} は {lang.Length} 文字"   // FSHARP は 6 文字
printfn $"%.2f{3.14159}|%5d{42}|{1234567:N0}"      // 3.14|   42|1,234,567
let s = sprintf "%s-%d" "id" 7                     // 書式付きで文字列を作る
printfn "%s" s                                     // id-7

printfn "%A" ("a,b,c".Split ',')                   // [|"a"; "b"; "c"|]
printfn "%s" (String.concat "-" [ "x"; "y"; "z" ]) // x-y-z
printfn "%s!" ("  hi  ".Trim())                    // hi!
printfn "%b %s" (lang.Contains "sharp") lang[1..3] // true sha（範囲で取り出す）
printfn "%b" ("abc" = "ABC".ToLower())             // true（= で中身を比較）

let json = """{ "name": "Ann" }"""                 // 三重引用符はエスケープ不要
printfn "%s" json
let multi = $$"""{"name": "{{lang}}"}"""           // $$ なら {{式}} で埋め込む
printfn "%s" multi                                 // {"name": "fsharp"}
```

### 条件分岐とパターンマッチ

`if` は値を返す式です。`match` は値の形で分岐するパターンマッチで、F# で最もよく使う構文です。考慮していないケースがあるとコンパイラが警告します。

```fsharp
let score = 72
let grade =
    if score >= 80 then "A"
    elif score >= 60 then "B"
    else "C"
printfn "%s" grade                       // B

let kind day =
    match day with
    | "sat" | "sun" -> "週末"
    | _ -> "平日"                         // _ はそれ以外すべて
printfn "%s %s" (kind "sat") (kind "mon") // 週末 平日

let size n =
    match n with
    | n when n >= 90 -> "大"              // when でガード条件
    | n when n >= 50 -> "中"
    | _ -> "小"
printfn "%s" (size score)                // 中

let describe pair =
    match pair with
    | 0, 0 -> "原点"                      // タプルの形で分岐
    | x, 0 -> $"x 軸上 ({x})"
    | _, y when y < 0 -> "下半分"
    | _ -> "その他"
printfn "%s / %s / %s" (describe (0, 0)) (describe (3, 0)) (describe (1, -2)) // 原点 / x 軸上 (3) / 下半分

let firstTwo xs =
    match xs with
    | [] -> "空"
    | [ x ] -> $"1 つ: {x}"
    | x :: y :: _ -> $"先頭 {x}, {y}"     // リストを先頭と残りに分解
printfn "%s" (firstTwo [ 1; 2; 3 ])      // 先頭 1, 2
```

### 関数とパイプライン

`let 関数名 引数 = 本体` で関数を定義します。引数を一部だけ渡すと、残りの引数を待つ新しい関数になります（部分適用）。`|>` で値を次の関数へ流すと、処理を上から下へ読める形で書けます。

```fsharp
let add a b = a + b                 // int -> int -> int
let add10 = add 10                  // 部分適用
printfn "%d %d" (add 1 2) (add10 5) // 3 15

let greet (name: string) = $"こんにちは、{name} さん"
printfn "%s" (greet "Ann")          // こんにちは、Ann さん

let applyTwice f x = f (f x)        // 関数を受け取る関数
printfn "%d" (applyTwice (fun x -> x * 2) 3) // 12

let result =
    [ 1 .. 10 ]
    |> List.filter (fun n -> n % 2 = 0) // 偶数だけ
    |> List.map (fun n -> n * n)        // 2 乗
    |> List.sum
printfn "%d" result                 // 220

let inc x = x + 1
let double x = x * 2
let incThenDouble = inc >> double   // 関数の合成（左から順に適用）
printfn "%d" (incThenDouble 5)      // 12

let divmod a b = a / b, a % b       // タプルで複数の値を返す
let q, r = divmod 17 5
printfn "%d %d" q r                 // 3 2

let rec factorial n =               // 再帰関数は rec を付ける
    if n <= 1 then 1L else int64 n * factorial (n - 1)
printfn "%d" (factorial 20)         // 2432902008176640000
```

### リスト・配列・シーケンス

`[ 1; 2; 3 ]` はリスト（不変の連結リスト）、`[| 1; 2; 3 |]` は配列（要素を書き換えられる）、`seq { ... }` は必要になるまで計算しない遅延シーケンスです。`List` / `Array` / `Seq` モジュールに同じ名前の関数がそろっています。

```fsharp
let nums = [ 3; 1; 2 ]
let more = 0 :: nums @ [ 5 ]                 // 先頭に追加・リスト同士を連結
printfn "%A %A" nums more                    // [3; 1; 2] [0; 3; 1; 2; 5]
printfn "%A" (List.sort nums)                // [1; 2; 3]
printfn "%d %d %d" nums.Head nums.Length (List.max nums) // 3 3 3
printfn "%A" (nums |> List.map (fun n -> n * 2))     // [6; 2; 4]
printfn "%d" (nums |> List.fold (fun acc n -> acc + n) 0) // 6
printfn "%A" (List.chunkBySize 2 [ 1 .. 5 ])          // [[1; 2]; [3; 4]; [5]]
printfn "%A" (List.tryFind (fun n -> n > 5) nums)     // None

let squares = [ for i in 1 .. 5 do if i % 2 = 1 then i * i ] // リスト内包表記
printfn "%A" squares                         // [1; 9; 25]

let arr = [| 10; 20; 30 |]
arr[0] <- 99                                 // 配列は書き換えられる
printfn "%A %d" arr arr.Length               // [|99; 20; 30|] 3

let evens = Seq.initInfinite (fun i -> i * 2) // 無限の遅延シーケンス
printfn "%A" (evens |> Seq.take 4 |> List.ofSeq) // [0; 2; 4; 6]

let ages = Map [ "Ann", 20; "Bob", 30 ]      // 不変のマップ（キー順）
let ages2 = ages |> Map.add "Cid" 40 |> Map.remove "Bob"
printfn "%A" ages2                           // map [("Ann", 20); ("Cid", 40)]
printfn "%A" (Map.tryFind "Dan" ages2)       // None
for KeyValue(name, age) in ages2 do printfn $"{name}: {age}"

let words = [ "fsharp"; "csharp"; "fsharp" ]
printfn "%A" (List.countBy id words)         // [("fsharp", 2); ("csharp", 1)]
printfn "%d" (Set.ofList words).Count        // 2
```

### レコードと判別共用体

レコードは名前付きのフィールドを持つ不変のデータ型、判別共用体（Discriminated Union）は「いくつかの形のどれか 1 つ」を表す型です。この 2 つで業務のデータを正確にモデル化するのが F# の得意分野です。

```fsharp
type User = { Name: string; Age: int }       // レコード

let ann = { Name = "Ann"; Age = 20 }
let older = { ann with Age = 21 }            // 一部だけ変えたコピー
printfn "%A" older                           // { Name = "Ann"（改行）Age = 21 } と 2 行で表示
printfn "%b" (ann = { Name = "Ann"; Age = 20 }) // true（値で比較）

type Shape =                                 // 判別共用体
    | Circle of radius: float
    | Rect of width: float * height: float
    | Point

let area shape =
    match shape with                         // ケースを網羅しないと警告が出る
    | Circle r -> System.Math.PI * r * r
    | Rect(w, h) -> w * h
    | Point -> 0.0

[ Circle 1.0; Rect(3.0, 4.0); Point ]
|> List.iter (fun s -> printfn "%.2f" (area s)) // 3.14 / 12.00 / 0.00

type PaymentMethod =
    | Cash
    | Card of number: string
    | BankTransfer of bank: string * account: string

let describe payment =
    match payment with
    | Cash -> "現金"
    | Card num -> $"カード 末尾 {num[num.Length - 4 ..]}"
    | BankTransfer(bank, _) -> $"{bank} への振込"

printfn "%s" (describe (Card "4111111111111111")) // カード 末尾 1111
```

### Option と Result で失敗を扱う

値がないかもしれないときは `null` の代わりに `Option`（`Some` / `None`）、失敗の理由を返したいときは `Result`（`Ok` / `Error`）を使います。.NET のライブラリが投げる例外は `try ... with` で受け止めます。

```fsharp
let parsePort (text: string) =
    match System.Int32.TryParse text with
    | false, _ -> Error $"数値ではありません: {text}"
    | true, p when p <= 0 || p >= 65536 -> Error $"範囲外: {p}"
    | true, p -> Ok p

for s in [ "8080"; "http"; "70000" ] do
    match parsePort s with
    | Ok port -> printfn "ポート %d" port
    | Error msg -> printfn "エラー: %s" msg
// ポート 8080 / エラー: 数値ではありません: http / エラー: 範囲外: 70000

let tryDivide a b = if b = 0 then None else Some(a / b)
printfn "%A" (tryDivide 10 2 |> Option.map (fun x -> x + 1)) // Some 6
printfn "%d" (tryDivide 1 0 |> Option.defaultValue -1)      // -1

let validate port =                          // Result をつなげる
    parsePort port
    |> Result.bind (fun p -> if p < 1024 then Error "特権ポート" else Ok p)
printfn "%A %A" (validate "80") (validate "8080") // Error "特権ポート" Ok 8080

try
    failwith "想定外"                         // Exception を投げる
with
| :? System.ArgumentException as e -> printfn "引数エラー: %s" e.Message
| e -> printfn "捕捉: %s" e.Message          // 捕捉: 想定外
```

### ループと再帰

`for ... in` と `while` でループを書けますが、F# ではコレクション関数や再帰で書くことが多くなります。末尾再帰の関数はループに最適化されるので、スタックがあふれません。

```fsharp
for i in 0 .. 2 do
    printf "%d " i                 // 0 1 2
printfn ""

for i in 10 .. -5 .. 0 do          // 増分を指定
    printf "%d " i                 // 10 5 0
printfn ""

let mutable n = 0
while n < 3 do
    n <- n + 1
printfn "%d" n                     // 3

let sumTo limit =
    let rec loop i acc =           // 内側に末尾再帰の関数を書くのが定番
        if i > limit then acc
        else loop (i + 1) (acc + i)
    loop 1 0
printfn "%d" (sumTo 1_000_000)     // 1784293664（int のオーバーフローで桁あふれする）
printfn "%d" (List.sum [ 1L .. 1_000_000L ]) // 500000500000
```

### クラスとインターフェース

.NET のクラスやインターフェースもそのまま定義できます。C# のライブラリと組み合わせるときや、状態を持つオブジェクトが必要なときに使います。

```fsharp
type Account(owner: string) =             // プライマリコンストラクター
    let mutable balance = 0m              // 外から見えない内部状態

    member _.Owner = owner                // プロパティ
    member _.Balance = balance
    member _.Deposit(amount: decimal) =
        if amount <= 0m then invalidArg (nameof amount) "金額は正の数"
        balance <- balance + amount
    override this.ToString() = $"{owner}: {balance} 円"

let acc = Account("Ann")
acc.Deposit 500m
printfn "%O" acc                          // Ann: 500 円

type IGreeter =
    abstract Greet: string -> string

type PoliteGreeter() =
    interface IGreeter with
        member _.Greet name = $"こんにちは、{name} さん"

let g = PoliteGreeter() :> IGreeter       // インターフェース型に変換（アップキャスト）
printfn "%s" (g.Greet "Bob")              // こんにちは、Bob さん

let quick =                               // オブジェクト式: その場でインターフェースを実装
    { new IGreeter with
        member _.Greet name = $"やあ {name}" }
printfn "%s" (quick.Greet "Cid")          // やあ Cid
```

### 計算式と非同期処理

`seq { }`・`async { }`・`task { }` は「計算式」と呼ばれる構文で、`let!` で非同期の結果を待ち、`yield` で値を順に返します。.NET の `Task` と相互にやり取りするときは `task { }` を使います。

```fsharp
open System.Threading.Tasks

let numbers = seq {
    yield 1
    yield! [ 2; 3 ]              // 別のシーケンスを展開
    for i in 4 .. 5 do yield i * 10
}
printfn "%A" (List.ofSeq numbers) // [1; 2; 3; 40; 50]

let fetch (name: string) (ms: int) = task {
    do! Task.Delay ms            // 待つ（I/O のつもり）
    return $"{name} 完了"
}

let main = task {
    let! a = fetch "A" 200       // let! で結果を待って受け取る
    let! results = Task.WhenAll [ fetch "B" 100; fetch "C" 100 ] // 並行に待つ
    return a :: List.ofArray results
}
printfn "%A" main.Result         // ["A 完了"; "B 完了"; "C 完了"]

let work = async {
    do! Async.Sleep 50
    return 42
}
printfn "%d" (Async.RunSynchronously work) // 42
```

### 単位（Units of Measure）

数値に単位を付けると、メートルと秒を足すような計算をコンパイル時にエラーにできます。実行時のコストはありません。

```fsharp
[<Measure>] type m      // メートル
[<Measure>] type s      // 秒
[<Measure>] type yen

let distance = 100.0<m>
let time = 9.58<s>
let speed = distance / time        // 型は float<m/s>
printfn "%.2f m/s" (float speed)   // 10.44 m/s

let price = 1200<yen>
let total = price * 3              // int<yen>
printfn "%d 円" (int total)        // 3600 円

// let wrong = distance + time     // コンパイルエラー: m と s は足せない
```

### モジュールとプロジェクト

関数や型は `module` でまとめ、ほかのファイルからは `open` で取り込みます。F# のプロジェクトではファイルのコンパイル順が意味を持ち、`.fsproj` に書いた順で、前にあるファイルの定義だけを後ろのファイルから使えます。

```fsharp
module Greeting =                    // モジュール（関数のまとまり）
    let private capitalize (s: string) = // private はモジュールの外から見えない
        s[0..0].ToUpper() + s[1..]

    let hello name = $"こんにちは、{capitalize name}"

module Math2 =
    let square x = x * x

open Math2                           // モジュールを開くと名前を直接使える

printfn "%s" (Greeting.hello "fsharp") // こんにちは、Fsharp
printfn "%d" (square 7)              // 49
```

```xml
<!-- App.fsproj: 上から順にコンパイルされる -->
<ItemGroup>
  <Compile Include="Domain.fs" />
  <Compile Include="Services.fs" />
  <Compile Include="Program.fs" />
</ItemGroup>
```

```sh
dotnet add package FSharp.Data      # NuGet パッケージを追加
dotnet run                          # プロジェクトを実行
```

スクリプトでは `#r "nuget: FSharp.Data"` と書くだけで NuGet パッケージを読み込めます。

### よく使う標準ライブラリ

F# からは .NET の標準ライブラリをそのまま使えます。JSON は `System.Text.Json`、ファイルは `System.IO`、日時は `System.DateOnly` などです。

```fsharp
open System
open System.IO
open System.Text.Json

type Tool = { Name: string; Stars: int }

let json = JsonSerializer.Serialize { Name = "fsharp"; Stars = 4000 }
printfn "%s" json                                     // {"Name":"fsharp","Stars":4000}
let tool = JsonSerializer.Deserialize<Tool> """{"Name":"paket","Stars":2000}"""
printfn "%s %d" tool.Name tool.Stars                  // paket 2000

let date = DateOnly(2026, 4, 1)
printfn "%s %A" (date.AddDays(7).ToString "yyyy-MM-dd") date.DayOfWeek // 2026-04-08 Wednesday

let path = Path.Combine(Path.GetTempPath(), "note.txt")
File.WriteAllLines(path, [ "1 行目"; "2 行目" ])
File.ReadLines path |> Seq.iter (printfn "%s")        // 1 行目 / 2 行目

printfn "%d %d %d" (max 3 7) (abs -4) (int (round 2.5)) // 7 4 2（round は偶数丸め）
let rnd = Random(42)
printfn "%b" (rnd.Next(10) < 10)                      // true
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `topWords` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```fsharp
open System.Text.RegularExpressions

let topWords (text: string) n =
    Regex.Matches(text.ToLowerInvariant(), "[a-z']+")
    |> Seq.map (fun m -> m.Value)
    |> Seq.countBy id                                  // 単語ごとの回数
    |> Seq.sortBy (fun (word, count) -> -count, word)  // 回数の多い順、同数なら辞書順
    |> Seq.truncate n
    |> List.ofSeq

printfn "%A" (topWords "The cat and the hat. The END and the start" 3)
// [("the", 4); ("and", 2); ("cat", 1)]
```

</details>
