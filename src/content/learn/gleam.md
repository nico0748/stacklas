---
intro: Gleam の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードは pub fn main を含む完全なモジュールなので、gleam new で作ったプロジェクトの src/<プロジェクト名>.gleam に貼って gleam run で実行できます。
requires: Gleam 1.14 以降（最新の gleam_stdlib が要求する版。最新は 1.19 系）。Erlang ターゲットで動かすには Erlang/OTP も必要
playground: https://playground.gleam.run/
resources:
  - { label: Language Tour（公式・ブラウザで実行できる）, url: https://tour.gleam.run/ }
  - { label: Gleam ドキュメント, url: https://gleam.run/documentation/ }
  - { label: gleam_stdlib のリファレンス, url: https://hexdocs.pm/gleam_stdlib/ }
  - { label: パッケージ検索, url: https://packages.gleam.run/ }
---

### はじめの一歩

プロジェクトを作って実行します。`src/hello.gleam` の `main` 関数が入口です。

```sh
gleam new hello
cd hello
gleam run          # コンパイルして実行（Erlang ターゲット）
gleam run --target javascript   # JavaScript として実行
```

```gleam
import gleam/io

pub fn main() {
  io.println("Hello, World!")
  let name = "Gleam"
  io.println("こんにちは、" <> name <> " さん")
}
```

`import` でモジュールを読み込み、`io.println` のように「モジュール名.関数名」で呼びます。文末の `;` は不要で、ブロックは `{}` で囲みます。書式は `gleam format` で自動的に整います。

### 変数と基本の型

`let` で名前を付けます。値はすべて不変で、型は推論されます。整数（`Int`）と浮動小数点数（`Float`）は別の型で、**演算子も別**（`Float` は `+.` `*.` など）です。

```gleam
import gleam/float
import gleam/int
import gleam/io
import gleam/string

pub fn main() {
  let count = 3
  let price = 1.5
  let title: String = "Stacklas"   // 型を書くこともできる
  let ok = True                     // Bool は True / False

  io.println(int.to_string(count * 2))           // 6
  io.println(float.to_string(price *. 2.0))      // 3.0
  io.println(int.to_string(7 / 2) <> " " <> int.to_string(7 % 2))  // 3 1
  io.println(float.to_string(int.to_float(count) *. price))         // 4.5
  io.println(string.inspect(#(title, ok)))       // #("Stacklas", True)（タプル）
  io.println(int.to_string(1_000_000 + 0xFF))    // 1000255

  let count = count + 1   // 同じ名前で付け直す（シャドーイング）
  io.println(int.to_string(count))               // 4
}
```

`string.inspect` はどんな値でも Gleam の書き方の文字列にします。デバッグには `echo 値` も使え、ファイル名と行番号付きで値を表示します。

### 文字列

文字列は UTF-8 で、連結は `<>` です。操作は `gleam/string` モジュールの関数で行います。数値との変換は `int.to_string` / `int.parse` を使います。

```gleam
import gleam/int
import gleam/io
import gleam/string

pub fn main() {
  let lang = "gleam"
  io.println(string.uppercase(lang))                        // GLEAM
  io.println(int.to_string(string.length("日本語")))       // 3（書記素の数）
  io.println(string.inspect(string.split("a,b,c", ",")))    // ["a", "b", "c"]
  io.println(string.join(["x", "y", "z"], "-"))             // x-y-z
  io.println(string.inspect(string.contains(lang, "lea")))  // True
  io.println(string.replace(lang, "g", "G"))                // Gleam
  io.println(string.slice(lang, 1, 3))                      // lea
  io.println(string.trim("  hi  ") <> "!")                  // hi!
  io.println(string.inspect(int.parse("42")))               // Ok(42)
  io.println(string.inspect(int.parse("abc")))              // Error(Nil)
  io.println(string.inspect(string.split_once("key=value", "=")))  // Ok(#("key", "value"))
}
```

`int.parse` は失敗するかもしれないので、結果が `Ok(値)` か `Error(...)` の `Result` 型で返ります（後の節で扱います）。

### 関数とパイプ

`fn` で関数を定義し、`pub` を付けるとほかのモジュールから呼べます。最後の式の値が戻り値です。`|>` は左の値を右の関数の**第 1 引数**に渡します。

```gleam
import gleam/int
import gleam/io
import gleam/list
import gleam/string

pub fn add(a: Int, b: Int) -> Int {
  a + b
}

// ラベル付き引数: 呼び出し側で名前を書ける
pub fn greet(name name: String, greeting greeting: String) -> String {
  greeting <> "、" <> name <> "さん"
}

fn twice(f: fn(a) -> a, x: a) -> a {
  f(f(x))
}

pub fn main() {
  io.println(int.to_string(add(1, 2)))                       // 3
  io.println(greet(greeting: "やあ", name: "Ann"))           // やあ、Annさん

  let square = fn(x) { x * x }                               // 無名関数
  io.println(int.to_string(twice(square, 3)))                // 81

  let add10 = add(10, _)                                     // _ で一部の引数を埋めた関数を作る
  io.println(int.to_string(add10(5)))                        // 15

  "  Gleam is FUN  "
  |> string.trim
  |> string.lowercase
  |> string.split(" ")
  |> list.map(string.capitalise)
  |> string.join("-")
  |> io.println                                              // Gleam-Is-Fun
}
```

### case とパターンマッチ

分岐は `case` だけです（`if` 文はありません）。すべての可能性を網羅していないとコンパイルエラーになるので、場合分けの漏れを防げます。

```gleam
import gleam/int
import gleam/io

fn classify(n: Int) -> String {
  case n {
    0 -> "ゼロ"
    n if n < 0 -> "負の数"                 // if でガード（追加の条件）
    n if n % 2 == 0 -> "正の偶数"
    _ -> "正の奇数"                        // _ はその他すべて
  }
}

fn describe(items: List(Int)) -> String {
  case items {
    [] -> "空"
    [x] -> "1 つだけ: " <> int.to_string(x)
    [first, ..rest] ->                     // 先頭と残りに分ける
      "先頭 " <> int.to_string(first) <> "、残り " <> int.to_string(length(rest)) <> " 個"
  }
}

fn length(items: List(a)) -> Int {
  case items {
    [] -> 0
    [_, ..rest] -> 1 + length(rest)        // ループの代わりに再帰
  }
}

fn route(path: String) -> String {
  case path {
    "/users/" <> id -> "ユーザー " <> id   // 文字列の先頭でマッチ
    "/" -> "トップ"
    _ -> "見つかりません"
  }
}

fn grade(score: Int) -> String {
  case score >= 60, score >= 80 {    // 複数の値をまとめて分岐
    _, True -> "A"
    True, False -> "B"
    False, _ -> "C"
  }
}

pub fn main() {
  io.println(classify(-5))           // 負の数
  io.println(classify(8))            // 正の偶数
  io.println(describe([]))           // 空
  io.println(describe([1, 2, 3]))    // 先頭 1、残り 2 個
  io.println(route("/users/42"))     // ユーザー 42
  io.println(grade(72))              // B
}
```

### リスト

リストは同じ型の値の連結リストです。`[x, ..rest]` で先頭に追加でき、処理は `gleam/list` モジュールの関数で書きます。ループ構文はありません。

```gleam
import gleam/int
import gleam/io
import gleam/list
import gleam/string

fn show(value: a) -> Nil {          // どんな型の値でも表示する
  io.println(string.inspect(value))
}

pub fn main() {
  let nums = [5, 3, 8, 1, 4]

  show(list.map(nums, fn(x) { x * 10 }))          // [50, 30, 80, 10, 40]
  show(list.filter(nums, fn(x) { x > 3 }))        // [5, 8, 4]
  show(list.fold(nums, 0, fn(acc, x) { acc + x }))  // 21
  show(list.sort(nums, by: int.compare))          // [1, 3, 4, 5, 8]
  show(int.sum(nums))                             // 21
  show(list.take(nums, 2))                        // [5, 3]
  show([0, ..nums])                               // [0, 5, 3, 8, 1, 4]
  show(list.contains(nums, 8))                    // True
  show(list.zip(["a", "b"], [1, 2]))              // [#("a", 1), #("b", 2)]
  show(list.index_map(["x", "y"], fn(s, i) { #(i, s) }))  // [#(0, "x"), #(1, "y")]
  show(list.find(nums, fn(x) { x > 5 }))          // Ok(8)
  show(list.sized_chunk(nums, 2))                 // [[5, 3], [8, 1], [4]]

  list.each(["a", "b"], io.println)               // a と b を 1 行ずつ表示
}
```

### カスタム型

`type` で独自の型を定義します。1 つの型に複数の**バリアント**（形）を持たせられ、`case` で形ごとに処理を分けます。フィールドを持つバリアントはレコードとして使えます。

```gleam
import gleam/float
import gleam/io
import gleam/list
import gleam/string

pub type Shape {
  Rect(width: Float, height: Float)
  Circle(radius: Float)
}

pub type User {
  User(name: String, age: Int, admin: Bool)
}

fn area(shape: Shape) -> Float {
  case shape {
    Rect(width: w, height: h) -> w *. h
    Circle(radius: r) -> 3.14 *. r *. r
  }
}

pub fn main() {
  [Rect(3.0, 4.0), Circle(radius: 1.0)]
  |> list.map(area)
  |> list.map(float.to_string)
  |> string.join(", ")
  |> io.println                                  // 12.0, 3.14

  let ann = User(name: "Ann", age: 20, admin: False)
  io.println(ann.name)                           // Ann（フィールドの参照）
  let promoted = User(..ann, admin: True)        // 一部だけ変えた新しい値
  io.println(string.inspect(promoted))           // User("Ann", 20, True)
  io.println(string.inspect(ann.admin))          // False（元の値は変わらない）
}
```

### Result と Option

Gleam には `null` も例外もありません。失敗するかもしれない処理は `Result(値, エラー)` を返し、「無いかもしれない値」は `Option(値)` で表します。

```gleam
import gleam/int
import gleam/io
import gleam/option.{type Option, None, Some}
import gleam/result
import gleam/string

pub type SignupError {
  NotANumber(String)
  TooYoung(Int)
}

fn parse_age(text: String) -> Result(Int, SignupError) {
  case int.parse(text) {
    Ok(age) -> Ok(age)
    Error(_) -> Error(NotANumber(text))
  }
}

fn nickname(name: String) -> Option(String) {
  case string.length(name) > 3 {
    True -> Some(string.slice(name, 0, 3))
    False -> None
  }
}

pub fn main() {
  io.println(string.inspect(parse_age("20")))        // Ok(20)
  io.println(string.inspect(parse_age("abc")))       // Error(NotANumber("abc"))

  parse_age("15")
  |> result.map(fn(age) { age + 1 })                 // 成功時だけ値を変換
  |> string.inspect
  |> io.println                                      // Ok(16)

  io.println(int.to_string(result.unwrap(int.parse("x"), 0)))   // 0（失敗時の既定値）

  case nickname("Alexander") {
    Some(nick) -> io.println("愛称: " <> nick)       // 愛称: Ale
    None -> io.println("愛称なし")
  }
  io.println(option.unwrap(nickname("Bo"), "なし"))  // なし
}
```

`let assert Ok(x) = 式` と書くと、失敗したときにプログラムを止める（パニックする）代わりに中身を取り出せます。テストや「絶対に失敗しない」場面だけで使います。

### use 式

`use` は「残りの処理をコールバック関数として渡す」ための構文です。`result.try` と組み合わせると、失敗したらそこで抜ける処理を入れ子にせず平らに書けます。

```gleam
import gleam/int
import gleam/io
import gleam/result
import gleam/string

pub type SignupError {
  NotANumber(String)
  TooYoung(Int)
}

fn parse_age(text: String) -> Result(Int, SignupError) {
  int.parse(text) |> result.replace_error(NotANumber(text))
}

fn check_adult(age: Int) -> Result(Int, SignupError) {
  case age >= 18 {
    True -> Ok(age)
    False -> Error(TooYoung(age))
  }
}

fn signup(name: String, age_text: String) -> Result(String, SignupError) {
  use age <- result.try(parse_age(age_text))    // Error ならここで関数を抜ける
  use age <- result.try(check_adult(age))
  Ok(name <> "（" <> int.to_string(age) <> " 歳）を登録しました")
}

pub fn main() {
  io.println(string.inspect(signup("Ann", "20")))   // Ok("Ann（20 歳）を登録しました")
  io.println(string.inspect(signup("Bob", "abc")))  // Error(NotANumber("abc"))
  io.println(string.inspect(signup("Cid", "15")))   // Error(TooYoung(15))
}
```

### ジェネリクス

型名の後ろに `(a)` のように型変数を書くと、どんな型でも入れられる型や関数を作れます。型変数は小文字で書きます。

```gleam
import gleam/int
import gleam/io
import gleam/string

pub type Stack(a) {
  Stack(items: List(a))
}

pub fn push(stack: Stack(a), item: a) -> Stack(a) {
  Stack([item, ..stack.items])
}

pub fn pop(stack: Stack(a)) -> Result(#(a, Stack(a)), Nil) {
  case stack.items {
    [] -> Error(Nil)
    [top, ..rest] -> Ok(#(top, Stack(rest)))
  }
}

pub fn pair_map(p: #(a, a), f: fn(a) -> b) -> #(b, b) {
  #(f(p.0), f(p.1))                       // タプルの要素は .0 .1 で取り出す
}

pub fn main() {
  let s = Stack([]) |> push("a") |> push("b")
  case pop(s) {
    Ok(#(top, _rest)) -> io.println(top)  // b
    Error(Nil) -> io.println("空")
  }

  io.println(string.inspect(pair_map(#(3, 4), int.to_string)))  // #("3", "4")
}
```

### Dict と Set

キーと値の組は `gleam/dict`、重複のない集合は `gleam/set` を使います。どちらも不変で、更新すると新しい値が返ります。

```gleam
import gleam/dict
import gleam/int
import gleam/io
import gleam/list
import gleam/option.{None, Some}
import gleam/set
import gleam/string

pub fn main() {
  let ages = dict.from_list([#("Ann", 20), #("Bob", 30)])
  let ages = dict.insert(ages, "Cid", 40)
  io.println(string.inspect(dict.get(ages, "Bob")))     // Ok(30)
  io.println(string.inspect(dict.get(ages, "Dan")))     // Error(Nil)
  io.println(int.to_string(dict.size(ages)))            // 3

  let counts =
    ["a", "b", "a", "c", "a"]
    |> list.fold(dict.new(), fn(acc, word) {
      dict.upsert(acc, word, fn(current) {
        case current {
          Some(n) -> n + 1
          None -> 1
        }
      })
    })
  counts
  |> dict.to_list
  |> list.sort(fn(x, y) { string.compare(x.0, y.0) })   // 順序は決まっていないので並べ替える
  |> string.inspect
  |> io.println                                         // [#("a", 3), #("b", 1), #("c", 1)]

  let tags = set.from_list(["go", "gleam", "go"])
  io.println(int.to_string(set.size(tags)))             // 2
  io.println(string.inspect(set.contains(tags, "gleam")))  // True
}
```

### モジュールと公開範囲

ファイル 1 つが 1 つのモジュールで、`src/` からのパスがモジュール名になります（`src/shop/cart.gleam` → `shop/cart`）。`pub` を付けたものだけが外から使えます。

```gleam
// src/shop/cart.gleam
import gleam/int
import gleam/list

/// opaque を付けると、型は公開しても中身（コンストラクタ）は隠せる
pub opaque type Cart {
  Cart(prices: List(Int))
}

pub fn new() -> Cart {
  Cart([])
}

pub fn add(cart: Cart, price: Int) -> Cart {
  Cart([price, ..cart.prices])
}

pub fn total(cart: Cart) -> Int {
  int.sum(cart.prices) |> with_tax
}

fn with_tax(price: Int) -> Int {   // pub が無いのでモジュール内専用
  price * 110 / 100
}

pub fn count(cart: Cart) -> Int {
  list.length(cart.prices)
}
```

```gleam
// src/hello.gleam
import gleam/int
import gleam/io
import shop/cart

pub fn main() {
  let c = cart.new() |> cart.add(1000) |> cart.add(500)
  io.println(int.to_string(cart.total(c)))   // 1650
  io.println(int.to_string(cart.count(c)))   // 2
}
```

外部パッケージは `gleam add パッケージ名` で追加します。コマンドの一覧はこのページのチートシートを参照してください。

### Erlang・JavaScript の関数を呼ぶ

`@external` で、Erlang や JavaScript の既存の関数に Gleam の型を付けて呼び出せます。ターゲットごとに実装を書き分けることもできます。

```gleam
import gleam/int
import gleam/io

@external(erlang, "erlang", "system_time")
@external(javascript, "./ffi.mjs", "now")
fn system_time_native() -> Int

@external(erlang, "math", "sqrt")
@external(javascript, "./ffi.mjs", "sqrt")
fn sqrt(x: Float) -> Float

pub fn main() {
  io.println("時刻の値: " <> int.to_string(system_time_native()))
  io.println(case sqrt(2.0) >. 1.41 {
    True -> "√2 > 1.41"
    False -> "?"
  })                                           // √2 > 1.41
}
```

```javascript
// src/ffi.mjs（JavaScript ターゲット用の実装）
export function now() {
  return Date.now();
}

export function sqrt(x) {
  return Math.sqrt(x);
}
```

Erlang の OTP（プロセスや Supervisor）を Gleam の型付きで使うには `gleam_otp` と `gleam_erlang` パッケージを使います。

### よく使う標準ライブラリ

`gleam_stdlib` は小さくまとめられていて、JSON・HTTP・時刻などは公式の別パッケージ（`gleam_json`、`gleam_http`、`gleam_time` など）に分かれています。

```gleam
import gleam/bit_array
import gleam/float
import gleam/int
import gleam/io
import gleam/list
import gleam/order
import gleam/string
import gleam/uri

pub fn main() {
  io.println(int.to_string(int.max(3, 7)))                  // 7
  io.println(string.inspect(int.compare(1, 2) == order.Lt))  // True
  io.println(float.to_string(float.round(2.6) |> int.to_float))  // 3.0
  io.println(string.pad_start("7", to: 3, with: "0"))       // 007
  io.println(string.inspect(list.unique([1, 1, 2, 3, 3])))  // [1, 2, 3]
  io.println(string.inspect(list.partition([1, 2, 3, 4], int.is_even)))
  // #([2, 4], [1, 3])

  let assert Ok(u) = uri.parse("https://example.com/path?q=1")
  io.println(string.inspect(u.host))                        // Some("example.com")
  io.println(string.inspect(uri.parse_query("a=1&b=2")))
  // Ok([#("a", "1"), #("b", "2")])

  io.println(bit_array.base64_encode(<<"hello":utf8>>, True))  // aGVsbG8=
}
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `top_words(text, n)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます（記号は単語の区切りとして扱います）。

<details>
<summary>解答例</summary>

```gleam
import gleam/dict
import gleam/int
import gleam/io
import gleam/list
import gleam/option.{None, Some}
import gleam/order
import gleam/string

pub fn top_words(text: String, n: Int) -> List(#(String, Int)) {
  text
  |> string.lowercase
  |> string.to_graphemes
  |> list.map(fn(c) {
    case string.contains("abcdefghijklmnopqrstuvwxyz'", c) {
      True -> c
      False -> " "
    }
  })
  |> string.concat
  |> string.split(" ")
  |> list.filter(fn(w) { w != "" })
  |> list.fold(dict.new(), fn(acc, w) {
    dict.upsert(acc, w, fn(c) {
      case c {
        Some(n) -> n + 1
        None -> 1
      }
    })
  })
  |> dict.to_list
  |> list.sort(fn(a, b) {
    int.compare(b.1, a.1)                        // 回数の多い順
    |> order.lazy_break_tie(fn() { string.compare(a.0, b.0) })  // 同数なら辞書順
  })
  |> list.take(n)
}

pub fn main() {
  top_words("The cat and the hat. The END and the start", 3)
  |> string.inspect
  |> io.println
  // [#("the", 4), #("and", 2), #("cat", 1)]
}
```

</details>
