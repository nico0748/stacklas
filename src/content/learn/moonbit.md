---
intro: MoonBit の基本文法を、公式ドキュメントの例をもとに上から順に読めるようにまとめています。MoonBit はまだ若い言語で文法が変わることがあるため、ここでは 2026 年後半時点の書き方（Int32 表記、raise によるエラー、moon.mod / moon.pkg 形式の設定ファイル）に合わせています。
requires: MoonBit ツールチェーン v0.10.19 以降（Int32 表記と moon.mod / moon.pkg 形式の設定ファイルを使うため）
playground: https://tour.moonbitlang.com/
resources:
  - { label: MoonBit ドキュメント（日本語）, url: https://docs.moonbitlang.com/ja/latest/ }
  - { label: A Tour of MoonBit for Beginners, url: https://docs.moonbitlang.com/en/latest/tutorial/tour.html }
  - { label: MoonBit Language Tour（ブラウザで試せる）, url: https://tour.moonbitlang.com/ }
  - { label: 言語リファレンス（基本）, url: https://docs.moonbitlang.com/en/latest/language/fundamentals.html }
---

### はじめの一歩

`moon new` でプロジェクトを作り、`moon run` で実行します。プログラムの入口は `fn main` で、引数リストも戻り値の型も書きません。

```sh
moon new hello        # プロジェクトを作る
cd hello
moon run cmd/main     # cmd/main パッケージの main を実行
```

```moonbit
fn main {
  let name = "MoonBit"
  println("Hello, World!")
  println("こんにちは、\{name} さん")   // \{...} で式を埋め込む
}
```

ソースファイルの拡張子は `.mbt` です。ブロックは `{}` で囲み、文末の `;` は不要です。書式は `moon fmt` で公式のスタイルに整えられます。インストールせずに試すなら、ブラウザ上で動く [MoonBit Language Tour](https://tour.moonbitlang.com/) が手軽です。

### 変数と基本の型

`let` で宣言した変数は再代入できません。書き換えたいときは `let mut` にします。型は右辺から推論されますが、`: 型` で明示もできます。

```moonbit
fn main {
  let count = 3                // Int32（Int は Int32 の別名として今も使える）
  let price : Double = 1.5     // 浮動小数点数
  let big = 10000000000L       // Int64 は末尾に L
  let title = "Stacklas"       // String
  let ok = true                // Bool
  let c : Char = 'A'           // 文字
  let mut total = 0            // 再代入できる変数
  total = total + count
  total += 1

  println(7 / 2)               // 3
  println(7 % 2)               // 1
  println(7.0 / 2.0)           // 3.5
  println(count.to_double() * price)  // 4.5（数値の型変換は明示する）
  println("\{title} \{ok} \{c} \{total} \{big}")  // Stacklas true A 4 10000000000

  let t = (1, "one")           // タプル
  println(t.0)                 // 1
  let (num, word) = t          // 分割して受け取る
  println("\{num}=\{word}")    // 1=one
}
```

`#|` で始まる行を並べると、エスケープなしの複数行文字列になります。

```moonbit
fn main {
  let text =
    #|1 行目
    #|2 行目 \n はそのまま
  println(text)
}
```

### 関数と引数

引数と戻り値の型は必ず書きます。最後の式が戻り値になるので `return` は途中で抜けるときだけ使います。`名前~` はラベル付き引数で、`= 値` を付けると省略可能になります。

```moonbit
fn add(a : Int32, b : Int32) -> Int32 {
  a + b
}

fn greet(name : String, greeting~ : String = "こんにちは") -> String {
  "\{greeting}、\{name}"
}

fn main {
  println(add(1, 2))                         // 3
  println(greet("Moon"))                     // こんにちは、Moon
  println(greet("Moon", greeting="やあ"))    // やあ、Moon

  let square = fn(x : Int32) { x * x }       // 無名関数
  println(square(4))                         // 16
  println([1, 2, 3].map(x => x * 10))        // [10, 20, 30]（x => ... は短い無名関数）
}
```

### 条件分岐とループ

`if` は値を返す式です。ループには C 風の `for`、`for .. in`、`while` があります。

```moonbit
fn main {
  let score = 72
  let grade = if score >= 80 { "A" } else if score >= 60 { "B" } else { "C" }
  println(grade)                       // B

  for i = 0; i < 3; i = i + 1 {        // C 風の for
    println(i)                         // 0 1 2
  }
  for x in 0..<3 {                     // 範囲（3 は含まない）
    println(x)
  }
  for index, elem in [4, 5, 6] {       // 添字と要素
    println("\{index}: \{elem}")
  }

  let mut n = 5
  while n > 0 {
    n = n - 1
  }

  // 状態を持つ for: continue で次の値を渡し、終わったら nobreak の値を返す
  let sum = for i = 1, acc = 0; i <= 6; i = i + 1 {
    if i % 2 == 0 {
      continue i + 1, acc + i
    }
  } nobreak {
    acc
  }
  println(sum)                         // 12（2 + 4 + 6）
}
```

### 配列とマップ

`Array[T]` は伸び縮みする配列、`Map[K, V]` は挿入順を保つハッシュマップです。`map` や `filter` などのメソッドを `.` でつなげて使えます。

```moonbit
fn main {
  let nums = [3, 1, 2]
  nums.push(5)                                       // 末尾に追加
  nums[0] = 4                                        // 添字で書き換え
  println(nums)                                      // [4, 1, 2, 5]
  println(nums.length())                             // 4
  println(nums.map(x => x * 2))                      // [8, 2, 4, 10]
  println(nums.filter(x => x % 2 == 0))              // [4, 2]
  println(nums.fold(init=0, (acc, x) => acc + x))    // 12
  println(nums.contains(2))                          // true

  let stock : Map[String, Int32] = { "apple": 3, "banana": 5 }
  stock.set("cherry", 7)                             // 追加・上書き
  println(stock.get("apple"))                        // Some(3)
  println(stock.get("melon"))                        // None
  println(stock.get_or_default("melon", 0))          // 0
  println(stock.contains("banana"))                  // true
  for name, qty in stock {
    println("\{name}: \{qty}")                       // apple: 3 → banana: 5 → cherry: 7
  }
}
```

`get` は値がないかもしれないので `Option`（`Some(値)` か `None`）を返します。

### 構造体とメソッド

フィールドは 1 行に 1 つ書き、書き換えたいフィールドには `mut` を付けます。メソッドは `fn 型名::メソッド名` で定義し、最初の引数が `self` なら `値.メソッド()` の形で呼べます。

```moonbit
#derive(Debug, Eq)
struct Point {
  x : Int32
  y : Int32
}

fn Point::new(x : Int32, y : Int32) -> Point {
  { x, y }                                   // { x: x, y: y } の省略形
}

fn Point::add(self : Point, other : Point) -> Point {
  { x: self.x + other.x, y: self.y + other.y }
}

struct Counter {
  mut count : Int32
}

fn Counter::increment(self : Counter) -> Unit {
  self.count += 1
}

fn main {
  let p = Point::new(1, 2).add(Point::new(3, 4))
  println("(\{p.x}, \{p.y})")                // (4, 6)
  let moved = Point::{ ..p, x: 0 }           // 一部だけ変えたコピー
  println(moved == Point::new(0, 6))         // true（Eq を derive したので比較できる）

  let c = Counter::{ count: 0 }
  c.increment()
  c.increment()
  println(c.count)                           // 2
}
```

`#derive(...)` は型の定義の前に書き、比較（`Eq`, `Compare`）やデバッグ表示（`Debug`）などの実装を自動で作ります。古い資料にある型の後ろの `derive(...)` は旧文法で、`moon fmt` で書き換えられます。

### 列挙型とパターンマッチ

`enum` のバリアントは値を持てます。`match` ですべての場合を網羅しないと、コンパイルエラーになります。

```moonbit
enum Shape {
  Square(Int32)
  Rect(Int32, Int32)
  Dot
}

fn area(s : Shape) -> Int32 {
  match s {
    Square(side) => side * side
    Rect(w, h) => w * h
    Dot => 0
  }
}

fn describe(n : Int32) -> String {
  match n {
    0 => "ゼロ"
    x if x < 0 => "負の数"            // if でガード条件を付けられる
    1 | 2 | 3 => "小さい数"
    _ => "大きい数"
  }
}

fn main {
  let shapes = [Square(3), Rect(2, 5), Dot]
  let total = shapes.fold(init=0, (acc, s) => acc + area(s))
  println(total)                      // 19
  println(describe(-5))               // 負の数
  println(describe(2))                // 小さい数
  println(shapes[1] is Rect(_, _))    // true（is でパターンに合うか調べる）
}
```

### トレイト

トレイトは「このメソッドを持つ型」という約束です。`impl トレイト for 型 with メソッド名(...)` で実装し、ジェネリクスの制約として使えます。

```moonbit
trait Animal {
  speak(Self) -> String
}

struct Duck {
  name : String
}

struct Dog {
  name : String
}

impl Animal for Duck with speak(self) {
  "\{self.name}: ガーガー"
}

impl Animal for Dog with speak(self) {
  "\{self.name}: ワン"
}

fn[A : Animal] introduce(animal : A) -> Unit {
  println(animal.speak())
}

fn main {
  introduce(Duck::{ name: "ドナルド" })   // ドナルド: ガーガー
  introduce(Dog::{ name: "ポチ" })        // ポチ: ワン
}
```

他のパッケージから実装できるトレイトにするには `pub(open) trait` と宣言します。`println` や `\{...}` で表示できる型は、標準の `Show` トレイトを実装している型です。

### Option とエラー処理

値がないかもしれない場合は `T?`（`Option[T]` の略記）を返します。失敗しうる関数は戻り値の型の後ろに `raise エラー型` を書き、`raise` でエラーを投げます。

```moonbit
fn find_index(xs : Array[Int32], target : Int32) -> Int32? {
  for i, x in xs {
    if x == target {
      return Some(i)
    }
  }
  None
}

suberror DivError {
  DivError(String)
}

fn div(x : Int32, y : Int32) -> Int32 raise DivError {
  if y == 0 {
    raise DivError("division by zero")
  }
  x / y
}

fn calc(a : Int32, b : Int32) -> Int32 raise DivError {
  div(a, b) * 2          // 普通に呼ぶと、エラーはそのまま呼び出し元へ伝わる
}

fn main {
  println(find_index([10, 20, 30], 20))                // Some(1)
  println(find_index([10, 20, 30], 99).unwrap_or(-1))  // -1

  try calc(42, 0) catch {
    DivError(msg) => println("エラー: \{msg}")        // エラー: division by zero
  } noraise {
    v => println(v)                                    // 成功したときだけ実行
  }

  let safe = div(42, 0) catch { _ => 0 }               // 失敗したら既定値
  println(safe)                                        // 0

  let res : Result[Int32, DivError] = Ok(div(6, 3)) catch { e => Err(e) }
  match res {
    Ok(v) => println("結果: \{v}")                     // 結果: 2
    Err(_) => println("失敗")
  }
}
```

エラー型を限定しない場合は `raise` だけを書きます（任意の `Error`）。手軽に失敗させたいときは `fail("メッセージ")` が使え、`try! f()` はエラーが起きたらその場でプログラムを止めます。`main` の中では、このように `try ... catch` や `catch { ... }` でエラーを受け止めて処理します。

### ジェネリクス

型パラメーターは `fn` や型名の直後に `[T]` で書きます。`T : Compare` のように制約を付けると、その型に `<` や `>` が使えることを保証できます。

```moonbit
fn[T : Compare] max_of(xs : Array[T]) -> T? {
  if xs.length() == 0 {
    return None
  }
  let mut best = xs[0]
  for x in xs {
    if x > best {
      best = x
    }
  }
  Some(best)
}

struct Stack[T] {
  items : Array[T]
}

fn[T] Stack::push(self : Stack[T], x : T) -> Unit {
  self.items.push(x)
}

fn[T] Stack::size(self : Stack[T]) -> Int32 {
  self.items.length()
}

fn main {
  println(max_of([3, 9, 4]))          // Some(9)
  println(max_of([2.5, 0.5]))         // Some(2.5)
  let empty : Array[Int32] = []
  println(max_of(empty))              // None

  let s : Stack[String] = { items: [] }
  s.push("a")
  s.push("b")
  println(s.size())                   // 2
}
```

### パッケージと moon コマンド

1 つのプロジェクト（モジュール）は `moon.mod` で、その中の各ディレクトリ（パッケージ）は `moon.pkg` で設定します。以前の `moon.mod.json` / `moon.pkg.json` は旧形式で、v0.10.19 で通常のコマンドからは読み込まれなくなりました。古いプロジェクトは `moon fmt` で新形式に移行できます。

`moon new hello` で作られるおもなファイルは次のとおりです。

- `moon.mod`: モジュール名・バージョン・依存関係
- `moon.pkg`, `hello.mbt`, `hello_test.mbt`: ルートパッケージ（ライブラリ）の設定・本体・テスト
- `cmd/main/moon.pkg`, `cmd/main/main.mbt`: 実行可能パッケージの設定と `fn main`

`moon.mod` の例です（独自の簡単な記法で、`名前 = 値` と `import { ... }` を並べます）。

```moonbit
name = "username/hello"
version = "0.1.0"
import { "moonbitlang/x@0.4.6" }
```

`cmd/main/moon.pkg` の例です。他のパッケージを `import` し、`pkgtype` で実行可能パッケージであることを示します。

```moonbit
import {
  "username/hello",
  "moonbitlang/x/fs" @fs,
}

pkgtype(kind: "executable")
```

インポートしたパッケージのものは `@別名.名前` で使います。別名は既定ではパスの最後の部分（ここでは `@hello`）で、`@fs` のように自分で付けることもできます。他のパッケージから使えるのは `pub` を付けた関数や型だけです（型の中身まで外から作成・変更させるなら `pub(all)`）。

```moonbit
// cmd/main/main.mbt
fn main {
  println(@hello.greet("Moon"))
}
```

```sh
moon check           # 型チェックだけ（速い）
moon build           # ビルド
moon run cmd/main    # 実行
moon test            # テストを実行
moon fmt             # 整形（旧形式の設定ファイルの移行もする）
moon add moonbitlang/x   # 依存パッケージを追加
moon build --target js   # JavaScript 向けにビルド（wasm-gc / native なども選べる）
```

### インラインテスト

`test "名前" { ... }` をソースファイルの中に直接書けます。`moon test` で実行され、`assert_eq` が失敗するとそのテストが止まります。`inspect` は値を表示した文字列を `content=` と比べるスナップショットテストで、`moon test --update` を実行すると `content=` の中身を自動で書き込んでくれます。

```moonbit
fn fizzbuzz(n : Int32) -> String {
  match (n % 3, n % 5) {
    (0, 0) => "FizzBuzz"
    (0, _) => "Fizz"
    (_, 0) => "Buzz"
    _ => n.to_string()
  }
}

test "fizzbuzz の基本" {
  assert_eq(fizzbuzz(3), "Fizz")
  assert_eq(fizzbuzz(10), "Buzz")
  assert_eq(fizzbuzz(15), "FizzBuzz")
}

test "スナップショット" {
  inspect(fizzbuzz(7), content="7")
  inspect(fizzbuzz(30) + "!", content="FizzBuzz!")
  inspect(fizzbuzz(5).length(), content="4")
}
```

`Debug` を derive した構造体などは `debug_inspect(値, content="...")` で比べます。テストを別ファイルに分けるときは `xxx_test.mbt` に書き、テスト対象を `@パッケージ名.関数` で呼びます（公開 API だけを使うブラックボックステスト）。

### 練習問題

文字列の配列を受け取り、各単語の出現回数を数えて `Map[String, Int32]` で返す関数 `count_words(words)` を書いてみましょう。あわせて、結果を確かめるテストも書いてください。

<details>
<summary>解答例</summary>

```moonbit
fn count_words(words : Array[String]) -> Map[String, Int32] {
  let counts : Map[String, Int32] = Map([])   // 空の {} はあいまいなので Map([]) と書く
  for w in words {
    counts.set(w, counts.get_or_default(w, 0) + 1)
  }
  counts
}

test "count_words" {
  let counts = count_words(["moon", "bit", "moon", "lang", "moon"])
  assert_eq(counts.get("moon"), Some(3))
  assert_eq(counts.get("bit"), Some(1))
  assert_eq(counts.get("sun"), None)
  assert_eq(counts.length(), 3)
}
```

`Map` は挿入順を保つので、`for word, n in counts { ... }` で回すと最初に出てきた順に取り出せます。

</details>
