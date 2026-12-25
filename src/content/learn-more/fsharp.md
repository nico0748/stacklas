---
can:
  - { text: CSV や JSON の見本を 1 つ渡すだけで、列名と型の付いたデータとして読める, see: FSharp.Data で CSV の列に型を付ける }
  - { text: kW と kWh の取り違えのような単位の間違いを、計算する前に見つけられる, see: 単位付きで充電時間と電気代を見積もる }
  - { text: 確認を済ませていない相手には送れない、という業務の決まりを型で表せる, see: 検査を通った値だけの型を作る }
  - { text: 数式やプログラムのような木の形のデータを、短い規則の並びで書き換えられる, see: 数式を微分して方程式を解く }
  - { text: .NET の Web サーバーの上で、小さな関数をつないで API を組み立てられる, see: Giraffe で関数をつないで API を作る }
checked: .NET SDK 11.0.101（F# 11、Linux）で実行。FSharp.Data 8.2、Giraffe 8.4
note: コードは sample.fsx のようなファイルに保存し、dotnet fsi sample.fsx で実行します。Giraffe の節だけはプロジェクトを作ります。
---

## この言語ならではの書き方

### アクティブパターンで判定に名前を付ける

> 正規表現や数値の読み取りを、`match` の枝の中に部品として組み込む。

```fsharp
open System.Text.RegularExpressions

let (|Match|_|) pattern text =                       // 合わないことがある判定
    let m = Regex.Match(text, pattern)
    if m.Success then Some [ for g in Seq.tail m.Groups -> g.Value ] else None

let (|Int|_|) (text: string) =
    match System.Int32.TryParse text with
    | true, n -> Some n
    | _ -> None

let (|Fast|Slow|) ms = if ms < 1000 then Fast else Slow(ms / 1000)   // 必ずどちらかになる判定

let explain line =
    match line with
    | Match @"^(\w+) (\S+) 5\d\d (\d+)ms$" [ _; path; Int(Slow sec) ] -> $"{path}: {sec} 秒待って失敗"
    | Match @"^(\w+) (\S+) 5\d\d" [ "POST"; path ] -> $"{path}: 送信に失敗"
    | Match @"^(\w+) (\S+) (\d+)" [ _; path; Int code ] -> $"{path}: {code}"
    | _ -> "読めない行"

[ "GET /users 503 4200ms"; "POST /login 500 80ms"; "GET / 200 12ms"; "???" ]
|> List.iter (explain >> printfn "%s")
// /users: 4 秒待って失敗
// /login: 送信に失敗
// /: 200
// 読めない行
```

`(| |)` で囲んだ名前の関数は、`match` の左側に書けるパターンになります。`_` を含む形は「合わないことがある」判定で、`Option` を返します。取り出した値にはさらに別のパターンを当てられるので、`Int(Slow sec)` は「整数として読め、しかも 1000 以上」という条件と、秒への変換を兼ねます。

判別共用体と違い、元の文字列や .NET のクラスの側を変える必要はありません。ただし枝を試すたびに関数が呼ばれ、上の 3 行目のログでは正規表現が 3 回動きます。重い判定は、`match` の前に 1 回だけ済ませておきます。

### パイプは型推論の向きも決める

> `xs |> List.map …` と書くと通るのに、逆に書くとエラーになる理由を知る。

```fsharp
let words = [ "fable"; "giraffe" ]

printfn "%A" (words |> List.map (fun w -> w.Length))         // [5; 7]
printfn "%A" (words |> List.map _.ToUpper())                 // ["FABLE"; "GIRAFFE"]
printfn "%A" (List.map (fun (w: string) -> w.Length) words)  // [5; 7]（型を書けば通る）

let slug: string -> string =
    _.Trim().ToLower() >> fun s -> s.Replace(' ', '-')
printfn "%s" (slug " Hello World ")                          // hello-world
```

```fsharp
List.map (fun w -> w.Length) words
// error FS0072: The type of this expression could not be inferred before accessing its members. …
```

F# の型推論は、左から右、上から下へ進みます。`words |>` が先にあれば `w` は `string` だと分かっていますが、あとから `words` を渡す形では、`w.Length` を読む時点で `w` の型が決まっていません。`List.map` が関数を先に、データを最後に取るのも、`|>` で左から流せるようにするためです。自作の関数も、データを最後の引数にするとつなげられます。

`_.Length` は `fun w -> w.Length` を縮めた書き方で、F# 8 から使えます。`let sizes = List.map List.length` のように引数を書かずに関数を作ると、後のコードから型が決まらなければ `error FS0030: Value restriction` になります。引数のない `let` は値の定義とみなされ、部分適用の結果である値は、どんな型にも使える形（ジェネリック）にできないためです。`let sizes xs = List.map List.length xs` と引数を書けば通ります。

### 検査を通った値だけの型を作る

> 「確認済みのメールアドレスにだけ請求書を送る」という決まりを、型で守らせる。

```fsharp
module Accounts =
    type Email = private Email of string             // 中身を作れるのは、このモジュールの中だけ
    module Email =
        let create (text: string) =
            if text.Contains '@' then Ok(Email(text.Trim().ToLower())) else Error $"メールではない: {text}"
        let value (Email text) = text

    type Verified = private Verified of Email
    let verify code email = if code = "1234" then Ok(Verified email) else Error "確認コードが違う"
    let sendInvoice (Verified email) = $"{Email.value email} に請求書を送る"

open Accounts

let run address code =
    Email.create address
    |> Result.bind (verify code)
    |> Result.map sendInvoice

printfn "%A" (run " Ann@Example.com " "1234")   // Ok "ann@example.com に請求書を送る"
printfn "%A" (run "ann" "1234")                 // Error "メールではない: ann"
printfn "%A" (run "ann@example.com" "0000")     // Error "確認コードが違う"
```

`Email` は、ケースが 1 つだけの判別共用体です。`private` を付けると、外から値を作る道は `Email.create` だけになります。そのため `Email` 型の値があれば、検査は済んでいると言えます。`sendInvoice` は引数の位置で `Verified` を分解していて、中で `if` を書く必要がありません。

検査を飛ばすと、どちらもコンパイルの時点で止まります。

```text
Email "x"
error FS1093: The union cases or fields of the type 'Email' are not accessible from this code location

Email.create "a@b" |> Result.map sendInvoice
error FS0001: Type mismatch. Expecting a 'Email -> 'a' but given a 'Verified -> string'
```

すべての文字列を包むと、取り出す手間のほうが増えます。取り違えたときに困る値と、必ず検査が要る値に使います。

### 比較と並べ替えが中身で決まる型

> 優先度と期限を持つレコードを、比べ方を書かずに並べ替え、集合やキーにする。

```fsharp
type Priority = Low | Normal | High                         // 後ろに書いたものほど大きい
type Todo = { Priority: Priority; Day: int; Title: string } // 上のフィールドから順に比べる

let todos =
    [ { Priority = Normal; Day = 3; Title = "資料" }
      { Priority = High; Day = 9; Title = "障害対応" }
      { Priority = High; Day = 2; Title = "返信" }
      { Priority = Normal; Day = 3; Title = "資料" } ]

for t in List.sortDescending todos do
    printfn "%A %d %s" t.Priority t.Day t.Title
// High 9 障害対応
// High 2 返信
// Normal 3 資料
// Normal 3 資料

printfn "%A" (List.max [ Low; High; Normal ])               // High
printfn "%d" (Set.ofList todos).Count                       // 3（同じ中身は 1 件）
printfn "%A" (todos |> List.sortBy (fun t -> t.Day, t.Priority) |> List.map _.Title)
// ["返信"; "資料"; "資料"; "障害対応"]
printfn "%b" ([| 1; 2 |] = [| 1; 2 |])                      // true（配列も中身で比べる）
```

レコード、判別共用体、タプル、リストには、`=` と `compare` が自動で付きます。比べる順番は、書いた順番そのものです。別の順に並べたいときは、最後の例のように `sortBy` へタプルを渡します。フィールドを並べ替えただけで `List.sort` の結果も変わるので、順番に意味がある型には、そのことをコメントに残します。

関数のように比べようのない値がフィールドに混ざると、`=` を使った場所でエラーになります。

```fsharp
type Rule = { Name: string; Check: int -> bool }
let positive = { Name = "正の数"; Check = fun n -> n > 0 }
printfn "%b" (positive = positive)
// error FS0001: The type 'Rule' does not support the 'equality' constraint because it is
//   a record, union or struct
//   with one or more structural element types which do not support the 'equality' constraint. …
```

## 一歩進んだ記法

### 計算式を自作して検査をつなぐ

> `let!` と `and!` の意味を自分で決めて、入力の間違いを全部まとめて返す。

```fsharp
type ValidationBuilder() =
    member _.MergeSources(a, b) =                          // and! で呼ばれる
        match a, b with
        | Ok x, Ok y -> Ok(x, y)
        | Error e1, Error e2 -> Error(e1 @ e2)             // 両方の間違いを残す
        | Error e, _ | _, Error e -> Error e
    member _.BindReturn(source, f) = Result.map f source   // let! … return で呼ばれる
let validation = ValidationBuilder()

let required name text = if text = "" then Error [ $"{name}は必須" ] else Ok text
let intIn name lo hi (text: string) =
    match System.Int32.TryParse text with
    | true, n when n >= lo && n <= hi -> Ok n
    | _ -> Error [ $"{name}は {lo}〜{hi}" ]

type Order = { Item: string; Count: int; Zip: string }
let parse item count zip =
    validation {
        let! item = required "商品" item
        and! count = intIn "個数" 1 99 count
        and! zip = required "郵便番号" zip
        return { Item = item; Count = count; Zip = zip }
    }

printfn "%A" (parse "本" "3" "100-0001" |> Result.map _.Count)   // Ok 3
printfn "%A" (parse "" "0" "100-0001")                            // Error ["商品は必須"; "個数は 1〜99"]
```

`async { }` や `task { }` は組み込みの構文ではなく、決まった名前のメソッドを持つオブジェクトです。コンパイラは `{ }` の中を、そのメソッドの呼び出しに書き換えます。同じ `let!` が、`task` では「待つ」、ここでは「成功したときだけ中身を取り出す」になります。

`let!` を並べると、2 つ目は 1 つ目の結果を使えるので、最初の失敗で止めるしかありません。`and!` は互いに無関係だという印なので、全部を調べてから間違いを合わせられます。上の `and!` を `let!` に変えると、`Bind` メソッドを用意していないためエラーになります。

```text
error FS0708: This control construct may only be used if the computation expression builder defines a 'Bind' method
```

### inline とメンバー制約

> 共通のインターフェースがない型でも、「`Length` を持つもの」ならまとめて扱う。

```fsharp
open System.IO

let inline totalLength (items: ^T list) : ^L =
    items |> List.sumBy (fun item -> (^T: (member Length: ^L) item))

printfn "%d" (totalLength [ "fable"; "giraffe" ])                     // 12（文字数、int）
File.WriteAllText("a.txt", "hello")
printfn "%d" (totalLength [ FileInfo "a.txt"; FileInfo "a.txt" ])     // 10（バイト数、int64）

let inline names<'T when 'T: (member Name: string)> (items: 'T list) =
    items |> List.map (fun item -> item.Name) |> String.concat ", "

printfn "%s" (names [ FileInfo "a.txt"; FileInfo "b.txt" ])           // a.txt, b.txt
printfn "%s" (names [ {| Name = "Ann"; Age = 20 |} ])                 // Ann

let inline lerp a b t = a + (b - a) * t
printfn "%g %M" (lerp 10.0 20.0 0.25) (lerp 10m 20m 0.25m)            // 12.5 12.50
```

.NET のジェネリクスでは、インターフェースにないメンバーは呼べません。`inline` を付けた関数は呼び出した場所に展開されるので、そこで分かっている型を使って「`Length` があるか」を調べられます。2 つ目の `'T: (member …)` は F# 7 からの書き方で、`item.Name` と普通に書けます。なければ `The type 'int' does not support the operator 'get_Name'` というコンパイルエラーです。

`inline` がないと、`+` を使う関数の型は 1 つに決まります。同じファイルでの最初の使い方に合わせ、使われていなければ `int` です。

```fsharp
let add a b = a + b
printfn "%d" (add 1 2)       // ここで int に決まる
printfn "%g" (add 1.5 2.5)
// error FS0001: The type 'int' is not compatible with any of the types
//   float,float32,System.Decimal, …
```

型を 1 つに決めてよいなら `let add (a: float) b = …` と書けば済みます。`inline` は呼ぶたびに本体が複製されるので、短い関数に限ります。

### MailboxProcessor で在庫を守る

> 同時に来る予約を受信箱に並べ、ロックを書かずに在庫の数え違いを防ぐ。

F# に標準で付いています。

```fsharp
type Message =
    | Reserve of count: int * AsyncReplyChannel<bool>
    | Left of AsyncReplyChannel<int>

let startStock initial =
    MailboxProcessor.Start(fun inbox ->
        let rec loop left =                               // left は引数で渡し、書き換えない
            async {
                match! inbox.Receive() with
                | Reserve(n, reply) when n > 0 && n <= left ->
                    reply.Reply true
                    return! loop (left - n)
                | Reserve(_, reply) ->
                    reply.Reply false
                    return! loop left
                | Left reply ->
                    reply.Reply left
                    return! loop left
            }
        loop initial)

let stock = startStock 100
let results =                                             // 複数のスレッドから 1,000 件
    [| 1..1000 |]
    |> Array.Parallel.map (fun _ -> stock.PostAndReply(fun reply -> Reserve(3, reply)))

printfn "%d 件が成功、残り %d" (results |> Array.filter id).Length (stock.PostAndReply Left)
// 33 件が成功、残り 1
```

`MailboxProcessor` は、受信箱と、そこから 1 通ずつ取り出すループの組です。何本のスレッドから送っても処理は 1 通ずつ進むので、「残りを見て、減らす」の間に割り込まれません。できる操作は `Message` のケースに並んでいて、返事は `AsyncReplyChannel` で送り返します。メッセージを待つ間、受け取る側のループはスレッドを占有しません（送る側の `PostAndReply` は、返事が来るまで止まります）。

ループの中で例外が出ると、受信箱は黙って止まり、`PostAndReply` は返事を待ち続けます。`stock.Error.Add(fun e -> …)` で気づけるようにし、`PostAndReply(…, timeout = 1000)` で待つ時間に上限を付けます（過ぎると `TimeoutException`）。数を 1 つ増やすだけなら、`Interlocked.Increment` で足ります。

## 小さな実装例

### 単位付きで充電時間と電気代を見積もる

> `kW`、`kWh`、`km`、`円` を型に付け、式の組み立ての間違いをコンパイラに調べさせる。

電気自動車で 200 km 走る分を 21 時から充電するとき、自宅と急速充電器でかかる時間と料金を比べます。自宅の単価は 23 時から 7 時まで安くなります。`charge.fsx` として保存します。

```fsharp
[<Measure>] type h
[<Measure>] type kW
[<Measure>] type kWh = kW h                          // kW × h のこと
[<Measure>] type km
[<Measure>] type yen

type Car = { Battery: float<kWh>; Economy: float<km / kWh>; MaxInput: float<kW> }
type Charger = { Name: string; Output: float<kW>; Price: float -> float<yen / kWh> }   // 時刻 → 単価

let car = { Battery = 60.0<kWh>; Economy = 6.5<km / kWh>; MaxInput = 90.0<kW> }
let home clock = if clock >= 23.0 || clock < 7.0 then 20.0<yen / kWh> else 35.0<yen / kWh>
let chargers =
    [ { Name = "自宅"; Output = 3.0<kW>; Price = home }
      { Name = "急速"; Output = 150.0<kW>; Price = fun _ -> 77.0<yen / kWh> } ]

let step = 0.25<h>                                   // 15 分ずつ進める

let charge car charger (start: float) (distance: float<km>) =
    let target = min car.Battery (distance / car.Economy)    // km ÷ (km/kWh) = kWh
    let power = min car.MaxInput charger.Output              // 車と充電器の遅いほう
    let rec loop time energy cost =
        if energy >= target then time, energy, cost
        else
            let added = min (power * step) (target - energy) // kW × h = kWh
            let clock = (start + time / 1.0<h>) % 24.0
            loop (time + added / power) (energy + added) (cost + added * charger.Price clock)
    loop 0.0<h> 0.0<kWh> 0.0<yen>

for charger in chargers do
    let time, energy, cost = charge car charger 21.0 200.0<km>
    let perKm = cost / 200.0<km>
    printfn "%s: %.1f kWh、%.1f 時間、%.0f 円（1 km あたり %.1f 円）"
        charger.Name energy time cost perKm
```

```sh
dotnet fsi charge.fsx
```

```text
自宅: 30.8 kWh、10.3 時間、717 円（1 km あたり 3.6 円）
急速: 30.8 kWh、0.3 時間、2369 円（1 km あたり 11.8 円）
```

`kWh = kW h` と宣言したので、`power * step` の型は自動で `float<kWh>` になります。`loop` の引数にも `charge` の戻り値にも単位を書いていませんが、すべて推論され、式の途中まで確かめられます。電池の容量（kWh）と充電器の出力（kW）のように、数字だけ見ると取り違えやすい値を比べると、次のように止まります。

```text
min car.Battery charger.Output
error FS0001: Type mismatch. Expecting a 'float<kWh>' but given a 'float<kW>'
The unit of measure 'kWh' does not match the unit of measure 'kW'
```

単位はコンパイルが終わると消えます。JSON やデータベースから読んだ数値には付いていないので、読み込むところで `value * 1.0<kWh>` と掛けて付けます。

### 数式を微分して方程式を解く

> 微分の公式をそのまま枝に並べ、導関数を作ってから数値を求める。

`x³ - 2x - 5 = 0` の解を、微分した式を使うニュートン法で求めます。`solve.fsx` として保存します。

```fsharp
type Expr =
    | X
    | Num of float
    | Add of Expr * Expr
    | Mul of Expr * Expr
    | Pow of Expr * int
    static member (+)(a, b) =                          // 足した時点で整理する
        match a, b with
        | Num x, Num y -> Num(x + y)
        | Num 0.0, e | e, Num 0.0 -> e                 // 0 はどちら側にあっても消える
        | _ -> Add(a, b)
    static member (*)(a, b) =
        match a, b with
        | Num x, Num y -> Num(x * y)
        | Num 0.0, _ | _, Num 0.0 -> Num 0.0
        | Num 1.0, e | e, Num 1.0 -> e
        | Num x, Mul(Num y, e) -> Mul(Num(x * y), e)   // 2*(3*x) → 6*x
        | _ -> Mul(a, b)

let rec diff expr =                                    // 微分の公式を 1 行ずつ
    match expr with
    | X -> Num 1.0
    | Num _ -> Num 0.0
    | Add(a, b) -> diff a + diff b
    | Mul(a, b) -> diff a * b + a * diff b
    | Pow(e, 1) -> diff e
    | Pow(e, 2) -> Num 2.0 * e * diff e
    | Pow(e, n) -> Num(float n) * Pow(e, n - 1) * diff e

let rec eval x expr =
    match expr with
    | X -> x
    | Num n -> n
    | Add(a, b) -> eval x a + eval x b
    | Mul(a, b) -> eval x a * eval x b
    | Pow(e, n) -> pown (eval x e) n

let rec show expr =
    match expr with
    | X -> "x"
    | Num n -> string n
    | Add(a, b) -> $"({show a} + {show b})"
    | Mul(a, b) -> $"{show a}*{show b}"
    | Pow(e, n) -> $"{show e}^{n}"

let solve start f =                                    // ニュートン法で f = 0 の x を探す
    let slope = diff f
    let rec loop x =
        let next = x - eval x f / eval x slope
        if abs (next - x) < 1e-9 then next else loop next
    loop start

let f = Pow(X, 3) + Num -2.0 * X + Num -5.0
printfn "f  = %s" (show f)
printfn "f' = %s" (show (diff f))
printfn "f'' = %s" (show (diff (diff f)))
printfn "x = %.6f" (solve 2.0 f)
```

```sh
dotnet fsi solve.fsx
```

```text
f  = ((x^3 + -2*x) + -5)
f' = (3*x^2 + -2)
f'' = 6*x
x = 2.094551
```

`diff` の各行は、教科書の微分の公式とほぼ同じ形です。`Num 0.0, e | e, Num 0.0 -> e` は、`|` の両側で同じ名前 `e` を取り出すパターンで、0 が左右どちらにあっても 1 行で済みます。整理の規則を `+` と `*` の定義に入れたので、`diff` は公式だけを書けば、`0*x` や `1*x` の残らない式を返します。

`Expr` に指数関数のケースを足すと、`diff`、`eval`、`show` の 3 か所すべてに警告が出て、直す場所の一覧になります。

```text
warning FS0025: Incomplete pattern matches on this expression. For example, the value 'Exp (_)' may indicate
a case not covered by the pattern(s).
```

## ライブラリと組み合わせる

### FSharp.Data で CSV の列に型を付ける

> 見本のファイルを読んだコンパイラが、列名と型を持つクラスを用意する。

スクリプトの先頭の `#r` が、導入のコマンドの代わりになります（プロジェクトでは `dotnet add package FSharp.Data`）。同じフォルダーに次の `sales.csv` を置きます。

```text
date,store,item,yen,note
2026-03-01,東京,本,1200,
2026-03-01,大阪,本,900,取り置き
2026-03-02,東京,ペン,300,
```

```fsharp
#r "nuget: FSharp.Data, 8.2.1"
open FSharp.Data

type Sales = CsvProvider<"sales.csv">                 // コンパイル時に見本を読む

for store, rows in Sales.GetSample().Rows |> Seq.groupBy _.Store do
    printfn "%s %d" store (rows |> Seq.sumBy _.Yen)   // 東京 1500 / 大阪 900

type Releases = JsonProvider<"""
  [ { "tag": "v1.2", "draft": false, "assets": [ { "size": 10 } ] },
    { "tag": "v1.1", "draft": true, "assets": [], "note": "修正" } ] """>

for r in Releases.GetSamples() do
    printfn "%s %b %d %A" r.Tag r.Draft (r.Assets |> Array.sumBy _.Size) r.Note
// v1.2 false 10 None
// v1.1 true 0 Some "修正"
```

`CsvProvider` は型プロバイダーという F# の仕組みで、コンパイラが動いている間に見本を読み、型を作ります。標準ライブラリだけで書くと、`line.Split ','` の 4 番目を `int` に変えるコードになり、列の番号や名前の間違いは実行するまで分かりません。ここでは `Yen` が最初から `int` で、エディターの補完にも出ます。JSON の見本で片方にしかない `note` は `Option` になります。

```text
_.Yenn
error FS0039: The type 'Row' does not define a field, constructor, or member named 'Yenn'. Maybe you want one of the following:
   Yen
```

型は見本だけから決まります。本番のデータは `Sales.Load "2026-04.csv"` で読みますが、`yen` に「未定」と書かれた行があると、実行時に `Couldn't parse row 1 according to schema: Expecting Int32 in yen, got 未定` という例外になります。見本には、空欄や小数など、実際に来る形を一通り入れておきます。

### Giraffe で関数をつないで API を作る

> リクエストを受ける小さな関数を `>=>` でつなぎ、API の全体を 1 つの値として組み立てる。

```sh
dotnet new web -lang F# -o Notes
cd Notes && dotnet add package Giraffe
```

`Program.fs` を次の内容に置き換え、`dotnet run` で起動します。

```fsharp
open System.Collections.Concurrent
open System.Threading
open Giraffe
open Microsoft.AspNetCore.Builder

type NewNote = { Title: string }
type Note = { Id: int; Title: string }

let notes = ConcurrentDictionary<int, Note>()
let mutable lastId = 0
let notFound: HttpHandler = RequestErrors.NOT_FOUND "note not found"

let getNote (id: int) : HttpHandler =
    match notes.TryGetValue id with
    | true, note -> json note
    | _ -> notFound

let requireTitle (body: NewNote) : HttpHandler =
    if System.String.IsNullOrWhiteSpace body.Title then
        RequestErrors.BAD_REQUEST "title is required"
    else
        fun next ctx -> next ctx                       // 何もせず、次の関数へ進む

let addNote (body: NewNote) : HttpHandler =
    fun next ctx ->                                    // 保存は、ここまで進んだときだけ
        let note = { Id = Interlocked.Increment &lastId; Title = body.Title }
        notes[note.Id] <- note
        Successful.CREATED note next ctx

let app: HttpHandler =
    choose [
        GET >=> routef "/notes/%i" getNote
        POST >=> route "/notes" >=> bindJson (fun body -> requireTitle body >=> addNote body)
        notFound
    ]

let builder = WebApplication.CreateBuilder()
builder.Services.AddGiraffe() |> ignore
let web = builder.Build()
web.UseGiraffe app
web.Run "http://localhost:5010"
```

```sh
curl localhost:5010/notes -H 'Content-Type: application/json' -d '{"title":"milk"}'  # {"id":1,"title":"milk"}
curl localhost:5010/notes/1      # {"id":1,"title":"milk"}
curl localhost:5010/notes/abc    # "note not found"
curl localhost:5010/notes -H 'Content-Type: application/json' -d '{}'                # "title is required"
```

Giraffe は [ASP.NET Core](/entries/aspnet-core/) の上で動きます。`GET`、`route`、`json` はどれも `HttpHandler` という同じ型の関数で、「次へ進む」か「ここで打ち切る」かを返します。`>=>` は前が進んだときだけ後ろを動かし、`choose` は先頭から順に試します。ASP.NET Core では属性やミドルウェアで足す検査も、ここでは `requireTitle` のような関数を 1 つ間に挟むだけです。

`addNote` の保存は `fun next ctx ->` の中に書きます。外に書くと、`requireTitle body >=> addNote body` と組み立てた時点で実行され、`"title is required"` と断ったメモも保存されます。

`routef "/notes/%i"` の `%i` は書式指定で、コンパイラが `getNote` の引数の型と照らし合わせます。`%s` に変えると、次のエラーで止まります。

```text
error FS0001: Type mismatch. … The type 'int' does not match the type 'string'
```

`{}` を送ると、`Title` には `null` が入ります。F# のコードの中では `string` に `null` を入れることはまずありませんが、JSON から作られた値は別なので、受け取った直後に調べます。応答の日本語は `\u725B\u4E73` のようなエスケープで返りますが、JSON としては同じ文字列です。
