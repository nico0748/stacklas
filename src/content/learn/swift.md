---
intro: Swift の基本文法を、手を動かしながら上から順に読めるようにまとめています。SwiftUI の例以外は、コードを .swift ファイルに貼って `swift ファイル名` で実行できます。
requires: Swift 6.0 以降（macOS は Xcode 16 以降、Linux / Windows は swift.org のツールチェーン。SwiftUI の例は Apple プラットフォームのみ）
playground: https://swiftfiddle.com/
resources:
  - { label: The Swift Programming Language（公式）, url: https://www.swift.org/documentation/tspl/ }
  - { label: The Swift Programming Language 日本語版（有志翻訳）, url: https://swift-programming-language-jp.gitbook.io/the-swift-programming-language-jp/ }
  - { label: Swift 入門（公式 Getting Started）, url: https://www.swift.org/getting-started/ }
---

### はじめの一歩

`hello.swift` を作って実行します。`main` 関数は不要で、ファイルの先頭から順に実行されます。行末のセミコロンも不要です。

```swift
print("Hello, World!")
print("名前は? ", terminator: "")   // 改行せずに出力
let name = readLine() ?? "ゲスト"    // 入力がなければ "ゲスト"
print("こんにちは、\(name) さん")
```

```sh
swift hello.swift                    # スクリプトとして実行
swiftc hello.swift -o hello && ./hello   # コンパイルしてから実行
```

ブロックは `{}` で囲みます。iOS / macOS アプリは Xcode で、それ以外は swift.org のツールチェーンと VS Code などで開発するのが一般的です。

### let と var、基本の型

`let` は再代入できない定数、`var` は再代入できる変数です。迷ったらまず `let` を使います。型は代入した値から推論されますが、`: 型` で明示もできます。

```swift
let count = 3               // Int（64 ビット環境では 64 ビット整数）
let price = 1.5             // Double（浮動小数点数）
let title: String = "Stacklas"
let isOK = true             // Bool
let initial: Character = "S"

var total = 0
total += count              // var なので再代入できる
// count = 4                // let なのでコンパイルエラー

print(7 / 2, 7 % 2, 7.0 / 2)    // 3 1 3.5
print(Double(count) * price)    // 4.5（Int と Double は明示的な変換が必要）
print(String(42) + "!")         // 42!
print((Int("42") ?? 0) + 1)     // 43（Int("...") は失敗しうるので Optional を返す）
print(title, isOK, initial, total)
```

Swift では `Int` と `Double` のような異なる数値型どうしを直接計算できません。`Double(x)` のように変換してから使います。

### 文字列と文字列補間

`\(式)` で値を文字列に埋め込めます。`"""` で囲むと複数行の文字列が書けます。

```swift
import Foundation   // String(format:) などの便利な機能を使うため

let lang = "swift"
print("\(lang.uppercased()) は \(lang.count) 文字")   // SWIFT は 5 文字
print(String(format: "%.2f", 3.14159))               // 3.14

let s = "  a,b,c  "
print(s.trimmingCharacters(in: .whitespaces).split(separator: ","))  // ["a", "b", "c"]
print(["x", "y", "z"].joined(separator: "-"))        // x-y-z
print(lang.contains("wi"), lang.hasPrefix("sw"))     // true true
print(lang.replacingOccurrences(of: "s", with: "S")) // Swift
print(lang.prefix(3), lang.suffix(2))                // swi ft

let json = """
    {"name": "\(lang)"}
    """                                              // 閉じ """ の字下げ分は取り除かれる
print(json)
```

Swift の文字列は Unicode を正しく扱うため、`lang[0]` のような整数での添字アクセスはできません。`prefix` / `suffix` / `first` などを使います。

### if と switch

`if` と `switch` は値を返す式としても使えます（Swift 5.9 以降）。`switch` はすべての場合を網羅する必要があり、C 言語のような `break` は不要です。

```swift
let score = 72

let grade = if score >= 80 { "A" } else if score >= 60 { "B" } else { "C" }
let label = score >= 60 ? "合格" : "不合格"     // 三項演算子
print(grade, label)                              // B 合格

func describe(_ x: Int) -> String {
    switch x {
    case 0:
        return "ゼロ"
    case 1...9:                       // 範囲にマッチ
        return "1 桁の数"
    case let n where n < 0:           // 条件付きのパターン
        return "負の数（\(n)）"
    default:
        return "その他"
    }
}
print(describe(5), describe(-3))     // 1 桁の数 負の数（-3）

let point = (0, 5)
switch point {                       // タプルでも分岐できる
case (0, 0): print("原点")
case (0, _): print("y 軸上")
default: print("それ以外")
}
```

### ループと範囲

`1...5` は 5 を含む範囲、`0..<5` は 5 を含まない範囲です。刻み幅を変えるときは `stride` を使います。

```swift
for i in 0..<3 {
    print(i)                                        // 0, 1, 2
}
for i in stride(from: 10, through: 0, by: -5) {
    print(i)                                        // 10, 5, 0
}
for (i, fruit) in ["apple", "banana"].enumerated() {
    print(i, fruit)
}
for i in 1...10 where i % 3 == 0 {
    print(i)                                        // 3, 6, 9
}

var n = 0
while n < 3 {
    n += 1
}
repeat {                                            // 最低 1 回は実行される
    n -= 1
} while n > 0
```

### 関数と引数ラベル

`func 名前(引数: 型) -> 戻り値の型` で定義します。呼び出し時には引数名（引数ラベル）を書くのが基本です。ラベルを省略させたい引数には `_` を付けます。

```swift
func greet(_ name: String, greeting: String = "こんにちは") -> String {
    "\(greeting)、\(name)"           // 式 1 つなら return を省略できる
}
print(greet("Nico"))                       // こんにちは、Nico
print(greet("Nico", greeting: "やあ"))      // やあ、Nico

func move(from start: Int, to end: Int) -> Int {   // 外部名と内部名を分ける
    end - start
}
print(move(from: 3, to: 10))               // 7

func total(_ nums: Int...) -> Int {        // 可変長引数
    nums.reduce(0, +)
}
print(total(1, 2, 3))                      // 6

func addTen(_ x: inout Int) {              // 引数を書き換える
    x += 10
}
var value = 1
addTen(&value)
print(value)                               // 11
```

### クロージャ

クロージャ（無名関数）は `{ 引数 in 本体 }` と書きます。引数は `$0`, `$1` で省略して参照できます。関数の最後の引数がクロージャのときは、括弧の外に出して書けます（後置クロージャ）。

```swift
let double: (Int) -> Int = { n in n * 2 }
print(double(5))                              // 10

func applyTwice(_ x: Int, _ f: (Int) -> Int) -> Int {
    f(f(x))
}
print(applyTwice(3) { $0 + 10 })              // 23（後置クロージャ）

let words = ["bb", "a", "ccc"]
print(words.sorted { $0.count < $1.count })   // ["a", "bb", "ccc"]
print(words.map { $0.uppercased() })          // ["BB", "A", "CCC"]
print(words.filter { $0.count > 1 })          // ["bb", "ccc"]

func makeCounter() -> () -> Int {
    var count = 0
    return {                                   // 外側の変数をキャプチャする
        count += 1
        return count
    }
}
let next = makeCounter()
print(next(), next())                          // 1 2
```

関数の外に保存して後から呼ぶクロージャには、引数の型に `@escaping` を付ける必要があります。

### 配列・辞書・Set

`let` で宣言すると中身も変更できず、`var` なら追加や削除ができます。

```swift
var nums = [3, 1, 2]
nums.append(5)
nums.sort()                                   // その場で並べ替え → [1, 2, 3, 5]
print(nums.count, nums.reduce(0, +))          // 4 11
print(nums.last ?? 0)                         // 5（空の場合があるので Optional）

var user = ["name": "Ann", "age": "20"]       // [String: String]
user["email"] = "ann@example.com"
print(user["phone", default: "未登録"])        // キーがなければ既定値
for (key, value) in user.sorted(by: { $0.key < $1.key }) {
    print(key, value)                          // 辞書は順序がないので並べ替えて表示
}

let tags: Set = ["web", "cli", "web"]         // 重複なし
print(tags.intersection(["cli", "ai"]))       // ["cli"]

let squares = (0..<10).filter { $0 % 2 == 0 }.map { $0 * $0 }
print(squares)                                // [0, 4, 16, 36, 64]

let point = (x: 10, y: 20)                    // タプル
let (x, y) = point                            // 分解して受け取る
print(x, y, point.x)                          // 10 20 10
```

### オプショナル

値がないかもしれないことを `String?` のような Optional 型で表します。Optional のままでは中身を使えないので、取り出し方をコンパイラに強制されます。

```swift
func findUser(id: Int) -> String? {
    id == 1 ? "Ann" : nil
}

let name = findUser(id: 2)
// print(name.count)                   // コンパイルエラー（nil かもしれない）
print(name?.count ?? 0)                // 0（オプショナルチェーンと ?? で既定値）
print(name ?? "ゲスト")                 // ゲスト

if let user = findUser(id: 1) {        // nil でなければ取り出して使う
    print("\(user) が見つかった")
}

func greetUser(id: Int) -> String {
    guard let user = findUser(id: id) else {   // nil なら早期リターン
        return "見つかりません"
    }
    return "こんにちは、\(user)"        // 以降は String として使える
}
print(greetUser(id: 1), greetUser(id: 3))

let port = Int("8080x") ?? 80          // 変換に失敗すると nil
print(port)                            // 80
```

`if let name { ... }` のように同じ名前で取り出す省略形も使えます。`name!` で強制的に取り出すこともできますが、nil だった場合はクラッシュするので、できるだけ `if let` / `guard let` / `??` で書きましょう。

### 構造体とクラス

`struct`（構造体）と `class`（クラス）はどちらもプロパティとメソッドを持てます。構造体はプロパティから自動でイニシャライザが作られ、Swift では多くの型を構造体で作るのが基本です。

```swift
struct Tool: Equatable {
    let name: String
    var stars = 0
    var tags: [String] = []

    var popular: Bool {               // 計算プロパティ
        stars >= 10_000
    }
}

let t = Tool(name: "vapor", stars: 25_000, tags: ["swift", "web"])
print(t)              // Tool(name: "vapor", stars: 25000, tags: ["swift", "web"])
print(t.popular)      // true
print(t == Tool(name: "vapor", stars: 25_000, tags: ["swift", "web"]))  // true

class Animal {
    let name: String
    init(name: String) {              // クラスはイニシャライザを自分で書く
        self.name = name
    }
    func speak() -> String { "..." }
}

class Dog: Animal {                   // 継承はクラスだけの機能
    override func speak() -> String { "\(name): ワン" }
}

print(Dog(name: "Pochi").speak())     // Pochi: ワン
```

`Equatable` に準拠させるだけで、構造体の `==` が自動で作られます。継承させたくないクラスには `final` を付けます。

### 値型と参照型

構造体・列挙型・配列・辞書・文字列は「値型」で、代入や引数渡しのたびにコピーされます。クラスは「参照型」で、代入しても同じインスタンスを指します。この違いが Swift を理解するうえで最も大切なポイントの 1 つです。

```swift
struct Point {
    var x: Int
    var y: Int

    mutating func move(dx: Int) {     // 自分のプロパティを変えるメソッドには mutating
        x += dx
    }
}

let a = Point(x: 0, y: 0)
var b = a                              // コピーされる
b.move(dx: 5)
print(a.x, b.x)                        // 0 5（a は変わらない）

final class Box {
    var value = 0
}

let box1 = Box()
let box2 = box1                        // 同じインスタンスを参照
box2.value = 10
print(box1.value)                      // 10（box1 から見ても変わっている）
print(box1 === box2)                   // true（同一インスタンスか）

let list1 = [1, 2]
var list2 = list1                      // 配列も値型
list2.append(3)
print(list1, list2)                    // [1, 2] [1, 2, 3]
```

`let` で宣言した構造体はプロパティも変更できませんが、`let` で宣言したクラスのインスタンスはプロパティを変更できます（参照先を変えられないだけ）。

### プロトコルと extension

プロトコルは型が持つべきプロパティやメソッドを決めます。`extension` を使うとプロトコルにデフォルト実装を足したり、既存の型（`String` など）にメソッドを追加したりできます。継承ではなくプロトコルと extension を組み合わせる書き方が Swift の特徴です。

```swift
import Foundation

protocol Shape {
    var name: String { get }
    func area() -> Double
}

extension Shape {                       // すべての Shape に共通の実装を足す
    func describe() -> String {
        "\(name) の面積は \(String(format: "%.1f", area()))"
    }
}

struct Circle: Shape {
    let r: Double
    let name = "円"
    func area() -> Double { Double.pi * r * r }
}

struct Rect: Shape {
    let w: Double
    let h: Double
    var name: String { "長方形" }
    func area() -> Double { w * h }
}

let shapes: [any Shape] = [Circle(r: 1), Rect(w: 2, h: 3)]   // 異なる型をまとめる
for shape in shapes {
    print(shape.describe())             // 円 の面積は 3.1 / 長方形 の面積は 6.0
}

func printArea(_ shape: some Shape) {   // ジェネリクスの省略記法
    print(shape.area())
}
printArea(Rect(w: 2, h: 2))             // 4.0

extension String {                      // 既存の型にメソッドを追加
    func slugified() -> String {
        lowercased().split(separator: " ").joined(separator: "-")
    }
}
print("Hello Stacklas".slugified())     // hello-stacklas
```

### 列挙型と関連値

`enum` は決まった値の集合を表します。各ケースに「関連値」として別々のデータを持たせることができ、`switch` で全ケースを網羅すると `default` が不要になります。

```swift
enum Level: Int, CaseIterable {
    case low = 1, mid, high              // 生の値（rawValue）は 1, 2, 3

    var label: String {
        switch self {
        case .low: "低"
        case .mid: "中"
        case .high: "高"
        }
    }
}

print(Level.mid.label, Level.mid.rawValue)   // 中 2
print(Level(rawValue: 3) == .high)           // true（数値から enum へ）
print(Level.allCases.count)                  // 3

enum LoadState {
    case success(data: String)
    case failure(code: Int, message: String)
    case loading
}

func render(_ state: LoadState) -> String {
    switch state {                           // 全ケース網羅なので default 不要
    case .success(let data):
        return "成功: \(data)"
    case .failure(let code, let message):
        return "失敗(\(code)): \(message)"
    case .loading:
        return "読み込み中..."
    }
}

print(render(.success(data: "OK")))
print(render(.failure(code: 404, message: "Not Found")))
print(render(.loading))
```

### エラー処理

エラーは `Error` プロトコルに準拠した型（多くは enum）で表し、`throw` で投げます。エラーを投げうる関数には `throws` を付け、呼び出し側は `try` を付けて `do`-`catch` で受け止めます。

```swift
enum ConfigError: Error {
    case notANumber(String)
    case outOfRange(Int)
}

func parsePort(_ text: String) throws -> Int {
    guard let port = Int(text) else {
        throw ConfigError.notANumber(text)
    }
    guard (1...65535).contains(port) else {
        throw ConfigError.outOfRange(port)
    }
    return port
}

do {
    let port = try parsePort("http")
    print(port)
} catch ConfigError.notANumber(let text) {
    print("数値ではありません: \(text)")
} catch {
    print("その他のエラー: \(error)")      // error という名前で受け取れる
}

let fallback = (try? parsePort("99999")) ?? 80   // 失敗したら nil にして既定値
print(fallback)                                  // 80

func work() {
    defer { print("必ず実行") }               // スコープを抜けるときに実行
    print("処理中")
}
work()
```

`try!` はエラーが起きないと確信できるときだけ使います（エラー時はクラッシュします）。Swift 6 からは `throws(ConfigError)` のように投げるエラーの型を指定することもできます。

### async/await と並行処理

時間のかかる処理（ネットワーク通信など）は `async` 関数として定義し、`await` で結果を待ちます。`async let` を使うと複数の処理を並行に進められます。

```swift
func fetch(_ name: String, seconds: UInt64) async -> String {
    try? await Task.sleep(nanoseconds: seconds * 1_000_000_000)  // ここで処理を譲る
    return "\(name) 完了"
}

func loadAll() async -> [String] {
    async let a = fetch("A", seconds: 1)     // 2 つを同時に開始
    async let b = fetch("B", seconds: 1)
    return await [a, b]                      // 約 1 秒で両方終わる
}

actor Visits {                               // 同時アクセスから状態を守る型
    private var count = 0
    func increment() -> Int {
        count += 1
        return count
    }
}

print(await loadAll())                       // ["A 完了", "B 完了"]

let visits = Visits()
print(await visits.increment())              // 1（actor のメソッドは await で呼ぶ）
```

スクリプトでは最上位で直接 `await` を書けます。アプリでは SwiftUI の `.task { }` や `Task { }` の中から async 関数を呼び出します。Swift 6 では、データ競合の可能性があるコードはコンパイル時にエラーとして検出されます。

### SwiftUI で画面を作る

SwiftUI は Apple プラットフォーム向けの宣言的 UI フレームワークです。画面は `View` プロトコルに準拠した構造体で表し、`@State` の値が変わると画面が自動で再描画されます。Xcode で iOS / macOS アプリのプロジェクトを作って試してください。

```swift
import SwiftUI

struct CounterView: View {
    @State private var count = 0         // 変わると body が再評価される

    var body: some View {
        VStack(spacing: 12) {            // 縦に並べる
            Text("カウント: \(count)")
                .font(.title)
            Button("+1") {
                count += 1
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}

#Preview {                               // Xcode のキャンバスにプレビュー表示
    CounterView()
}
```

### よく使う標準ライブラリ

`map` / `filter` / `reduce` などのコレクション操作と、`Codable` による JSON の変換がよく使われます。

```swift
import Foundation

let words = "a b a c b a".split(separator: " ").map(String.init)
var counts: [String: Int] = [:]
for w in words {
    counts[w, default: 0] += 1               // キーがなければ 0 から数える
}
print(counts["a"] ?? 0)                      // 3

let groups = Dictionary(grouping: ["apple", "avocado", "banana"]) { $0.prefix(1) }
print(groups["a"] ?? [])                     // ["apple", "avocado"]

let nums = [5, 3, 8, 1]
print(nums.max() ?? 0)                       // 8
print(nums.sorted(by: >).prefix(2))          // [8, 5]
print(nums.compactMap { $0 > 3 ? $0 * 10 : nil })   // [50, 80]（nil は除外）
print(nums.allSatisfy { $0 > 0 })            // true
print(Array(zip([1, 2], ["a", "b"])))        // [(1, "a"), (2, "b")]
print(Int.random(in: 1...6))                 // 1〜6 のサイコロ

struct Repo: Codable {                       // JSON と相互変換できる型
    let name: String
    let stars: Int
}

let encoder = JSONEncoder()
encoder.outputFormatting = [.sortedKeys]
let data = try encoder.encode(Repo(name: "vapor", stars: 25_000))
print(String(decoding: data, as: UTF8.self)) // {"name":"vapor","stars":25000}

let input = #"[{"name": "swiftlint", "stars": 19000}]"#   // #"..."# は生文字列
let repos = try JSONDecoder().decode([Repo].self, from: Data(input.utf8))
print(repos[0].name)                         // swiftlint
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を返す関数 `topWords(_:)` を書いてみましょう。大文字・小文字は区別せず、同じ回数のときは先に出てきた単語を優先します。

<details>
<summary>解答例</summary>

```swift
func topWords(_ text: String, n: Int = 3) -> [(String, Int)] {
    let words = text.lowercased()
        .split { !($0.isLetter || $0 == "'") }   // 英字とアポストロフィ以外で区切る
        .map(String.init)

    var counts: [String: Int] = [:]
    var firstSeen: [String: Int] = [:]
    for (i, w) in words.enumerated() {
        counts[w, default: 0] += 1
        if firstSeen[w] == nil { firstSeen[w] = i }
    }

    let ranked = counts.sorted { a, b in
        a.value != b.value ? a.value > b.value : firstSeen[a.key]! < firstSeen[b.key]!
    }
    return ranked.prefix(n).map { ($0.key, $0.value) }
}

print(topWords("The cat and the hat. The END and the start"))
// [("the", 4), ("and", 2), ("cat", 1)]
```

</details>
