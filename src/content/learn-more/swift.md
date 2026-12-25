---
can:
  - { text: 入力、保存、グラフがそろった iPhone のアプリを、画面の設計ファイルなしで 1 つの Swift ファイルに書ける, see: 支出を棒グラフで見る iPhone アプリ }
  - { text: 複数のスレッドから同時に触られる値を、実行する前にコンパイラに見つけさせられる, see: Sendable と Mutex で共有を守る }
  - { text: C のライブラリを、つなぎのコードを書かずに直接呼べる, see: SQLite を C の関数のまま呼ぶメモ帳 }
  - { text: ログから取り出した値に、正規表現のグループ名でそのまま触れる, see: ログから遅い URL を探すスクリプト }
  - { text: アプリと同じ言語で、JSON を返すサーバーを書ける, see: Hummingbird 2 で API を作る }
checked: 実行していない（Swift の処理系を入手できない環境だったため）。Swift 6.4.4 のコンパイラのソース、The Swift Programming Language、Swift Evolution、Apple の開発者向け文書、Hummingbird 2.30.0、swift-argument-parser 1.8.2、Swift Testing の文書とソースで書き方を確かめ、構文だけを tree-sitter-swift 0.7.4 で検査した
note: コードの横のコメントは、実行した出力ではなく、言語の仕様から決まる動きの説明です。エラー文は Swift 6.4.4 のコンパイラのソースから引用しています。
---

## この言語ならではの書き方

### 結果ビルダーで専用の書式を作る

> `return` もカンマも書かずに、並べた式を 1 つの値へ組み立てさせる。

```swift
@resultBuilder
enum LinesBuilder {
    static func buildExpression(_ line: String) -> [String] { [line] }
    static func buildExpression(_ lines: [String]) -> [String] { lines }
    static func buildBlock(_ parts: [String]...) -> [String] { parts.flatMap { $0 } }
    static func buildOptional(_ part: [String]?) -> [String] { part ?? [] }    // else のない if
    static func buildEither(first part: [String]) -> [String] { part }         // if の側
    static func buildEither(second part: [String]) -> [String] { part }        // else の側
    static func buildArray(_ parts: [[String]]) -> [String] { parts.flatMap { $0 } }  // for
}

func section(_ title: String, @LinesBuilder body: () -> [String]) -> [String] {
    ["## \(title)"] + body().map { "- \($0)" }
}

@LinesBuilder
func report(failures: [String], isDraft: Bool) -> [String] {
    if isDraft { "（下書き）" }
    section("テスト") {
        if failures.isEmpty {
            "すべて成功"
        } else {
            for name in failures { "失敗: \(name)" }
        }
    }
}

print(report(failures: ["login", "search"], isDraft: false).joined(separator: "\n"))
// 「## テスト」の下に、失敗した名前が 1 行ずつ並ぶ
```

`@LinesBuilder` を付けた関数やクロージャの中では、並べた式の値が捨てられず、`buildBlock` に順に渡されます。`if` は `buildOptional` か `buildEither`、`for` は `buildArray` の呼び出しに置き換わります。用意していない構文は使えないので、書式に許す範囲を作る側が決められます。

[SwiftUI](/entries/swiftui/) の `VStack { … }` も、正規表現を組み立てる `Regex { … }` もこの仕組みです。中に `print("確認")` を書くと、その戻り値 `()` まで部品として扱われ、SwiftUI では `type '()' cannot conform to 'View'` というエラーになります。`let _ = print("確認")` と宣言の形にすると、部品には数えられません。

### some と any の使い分け

> 長い型名を隠して返すか、違う型を混ぜて持つかを、1 語で書き分ける。

```swift
// 型は 1 つに決まっていて、呼ぶ側には名前を見せない
func evens(in numbers: [Int]) -> some Sequence<Int> {
    numbers.lazy.filter { $0.isMultiple(of: 2) }
}

func total(_ numbers: some Sequence<Int>) -> Int {      // 呼ぶ側が型を決める
    numbers.reduce(0, +)
}

// 実行時に中身が入れ替わる箱。違う型を 1 つの配列に入れられる
let sources: [any Sequence<Int>] = [[1, 2], Set([3]), 4...6, evens(in: [7, 8])]
for source in sources {
    print(type(of: source), total(source))              // any の箱を開けて some に渡す
}
```

`evens` が実際に返すのは、`LazyFilterSequence<…>` という長い型です。`some` を使うと、コンパイラは本当の型を知ったまま最適化でき、読む人には「`Int` の並び」だけが見えます。`any` は中身を箱に入れて持つので、違う型を混ぜられる代わりに、呼び出しのたびに中身の型を調べます。まず `some` で書き、配列や辞書に混ぜて入れるときだけ `any` にします。

`some` を返す関数は、すべての `return` が同じ型でなければなりません。`if` で配列と `Set` を返し分けると、次のエラーになります。

```text
function declares an opaque return type 'some Sequence<Int>', but the return statements in its body do not have matching underlying types
```

`some Sequence<Int>` の `<Int>` は要素の型の指定で、Swift 5.7 以降の書き方です。

### if case と自作の ~= で形を照合する

> `switch` の外でもパターンを使い、照合の意味そのものも自分の型に合わせる。

```swift
enum Job {
    case waiting
    case running(progress: Double)
    case failed(code: Int, tries: Int)
}

func ~= (pattern: Set<Int>, value: Int) -> Bool { pattern.contains(value) }
let temporary: Set = [429, 502, 503]

func next(_ job: Job) -> String {
    switch job {
    case .failed(code: temporary, tries: ..<3): "もう一度"    // Set と範囲で照合する
    case .failed(let code, _): "中止（\(code)）"
    case .running(let progress) where progress > 0.9: "まもなく完了"
    case .waiting, .running: "待つ"
    }
}

let jobs: [Job] = [.waiting, .running(progress: 0.95), .failed(code: 503, tries: 1)]
for case .failed(let code, let tries) in jobs {              // 合う要素だけを回る
    print(code, tries, next(.failed(code: code, tries: tries)))
}
if case .running(let progress) = jobs[1], progress > 0.5 {   // 1 つの形だけを調べる
    print("半分を過ぎた")
}
for case let value? in [1, nil, 3] { print(value) }          // nil を飛ばす
```

`case` に値を書くと、Swift は `パターン ~= 値` を呼んで照合します。`case 1...9` が範囲の判定になるのも、範囲用の `~=` が標準で用意されているからです。`Set<Int>` 用を 1 行足すと、`case .failed(code: temporary, …)` のように、関連値の中でも集合で照合できます。

`if case` は右側に値を書きます。`=` は代入ではなく「この形に合うか」という意味です。調べる形が 1 つなら `if case` や `guard case`、すべての場合を扱うなら、書き漏れをコンパイラが見つける `switch` を使います。

### プロパティラッパーと $ の正体

> 「0〜100 に収める」のような決まりを、`@` の 1 語で何度でもプロパティに付ける。

```swift
@propertyWrapper
struct Clamped {
    private let range: ClosedRange<Int>
    private var value: Int
    private(set) var projectedValue = false          // $volume で読める値

    init(wrappedValue: Int, _ range: ClosedRange<Int>) {
        self.range = range
        value = min(max(wrappedValue, range.lowerBound), range.upperBound)
    }

    var wrappedValue: Int {                          // volume で読み書きされる値
        get { value }
        set {
            value = min(max(newValue, range.lowerBound), range.upperBound)
            projectedValue = value != newValue
        }
    }
}

struct Player {
    @Clamped(0...100) var volume = 50
    @Clamped(1...4) var speed = 1
}

var player = Player()
player.volume = 120
print(player.volume, player.$volume)    // volume は 100 に直り、$volume は true になる
player.volume = 30
print(player.volume, player.$volume)    // 範囲内なので 30 のまま、$volume は false に戻る
```

`@Clamped(0...100) var volume = 50` は、`_volume` という名前の `Clamped` を裏に作り、`volume` の読み書きをその `wrappedValue` に回す書き方です。`$volume` は `projectedValue` を返します。何を返すかはラッパーごとに自由で、SwiftUI の `@State` は「読み書きの両方ができる参照」（`Binding`）を返します。`TextField("名前", text: $name)` の `$` はこれです。

ラッパーを付けたプロパティは、ただの代入に見えて別の処理が動きます。通信や保存のように失敗しうる処理は、ラッパーに隠さずメソッドにします。スクリプトの最上位の変数に付けると `property wrappers are not yet supported in top-level code` になるので、型か関数の中で使います。

### \.name で項目そのものを渡す

> 並べ替えの基準や書き換える場所を、文字列でもクロージャでもなく型付きの値で渡す。

```swift
struct License { var id: String }
struct Tool {
    var name: String
    var stars: Int
    var license: License
}

extension Sequence {
    func sorted<Value: Comparable>(by path: KeyPath<Element, Value>) -> [Element] {
        sorted { $0[keyPath: path] < $1[keyPath: path] }
    }
}

let tools = [
    Tool(name: "vapor", stars: 26_000, license: License(id: "MIT")),
    Tool(name: "hummingbird", stars: 1_800, license: License(id: "Apache-2.0")),
]
print(tools.map(\.name))                     // { $0.name } と同じ
print(tools.sorted(by: \.license.id).map(\.name))   // 入れ子の項目でも並べ替えられる

@dynamicMemberLookup
struct Draft<Value> {                        // 元の値を残したまま編集する入れ物
    let original: Value
    var current: Value
    init(_ value: Value) { original = value; current = value }

    subscript<Field>(dynamicMember path: WritableKeyPath<Value, Field>) -> Field {
        get { current[keyPath: path] }
        set { current[keyPath: path] = newValue }
    }
    func changed<Field: Equatable>(_ path: KeyPath<Value, Field>) -> Bool {
        original[keyPath: path] != current[keyPath: path]
    }
}

var draft = Draft(tools[0])
draft.stars += 1                             // Draft に stars はないが、current.stars に届く
print(draft.changed(\.stars), draft.changed(\.name))   // stars だけが true
```

`\Tool.name` は「`Tool` の `name` という場所」を表す値で、キーパスと呼びます。型が文脈から決まれば `\.name` と略せます。存在しない項目を書くとコンパイルエラーになり、Xcode で名前を変えればキーパスも一緒に変わります。読むだけなら `KeyPath`、書き換えるなら `WritableKeyPath` で受け取ります。

`@dynamicMemberLookup` を付けた型は、自分にない名前を呼ばれると、それをキーパスにして `subscript(dynamicMember:)` に渡します。SwiftUI で `$user.address.city` と深くたどれるのは、`Binding` がこの形で作られているからです。クロージャの代わりになるのは項目を 1 つ読む処理だけで、計算や比較が入るなら `{ }` で書きます。

### 文字列補間を SQL の組み立てに変える

> `\(値)` を文字列につながず、値だけを別に集めて安全な SQL を作る。

```swift
struct SQL: ExpressibleByStringInterpolation {
    var text: String
    var values: [any CustomStringConvertible] = []

    init(stringLiteral value: String) { text = value }
    init(stringInterpolation parts: StringInterpolation) {
        text = parts.text
        values = parts.values
    }

    struct StringInterpolation: StringInterpolationProtocol {
        var text = ""
        var values: [any CustomStringConvertible] = []
        init(literalCapacity: Int, interpolationCount: Int) {}

        mutating func appendLiteral(_ literal: String) { text += literal }
        mutating func appendInterpolation(_ value: some CustomStringConvertible) {
            values.append(value)
            text += "$\(values.count)"
        }
        mutating func appendInterpolation(column name: String) {
            text += "\"" + name.replacing("\"", with: "\"\"") + "\""
        }
    }
}

let input = "' OR 1=1 --"
let query: SQL = "SELECT * FROM users WHERE name = \(input) AND age > \(20) ORDER BY \(column: "age")"
print(query.text)      // 値の場所は $1 と $2 になり、列名は "age" と引用符で囲まれる
print(query.values)    // input と 20 は、SQL とは別の配列に入っている
```

変数の型が `SQL` だと分かっているので、コンパイラは右側を `String` にせず、固定の部分を `appendLiteral`、`\( )` の中を `appendInterpolation` に渡します。`\(column: "age")` のように、引数の名前で扱いを変えることもできます。Apple の `Logger` で書く `\(name, privacy: .private)` もこの仕組みです。

JavaScript のタグ付きテンプレートと違い、呼ぶ側に目印は要りません。代わりに、先に普通の文字列へ組み立てた変数を渡すと、`String` と `SQL` は別の型なのでコンパイルエラーになります。危険な渡し方が型で止まります。

## 一歩進んだ記法

### [weak self] で循環参照を切る

> 閉じた画面が、保存されたクロージャに握られてメモリに残り続けるのを防ぐ。

```swift
final class Downloader {
    var onFinish: ((String) -> Void)?
    func finish() { onFinish?("報告書.pdf") }
}

final class Screen {
    let downloader = Downloader()
    var title = "読み込み中"
    deinit { print("画面を解放") }

    func startLeaking() {
        downloader.onFinish = { name in self.title = name }      // 互いに握り合う
    }
    func start() {
        downloader.onFinish = { [weak self] name in
            guard let self else { return }                       // 画面がもうなければ何もしない
            title = name
        }
    }
}

func show(_ prepare: (Screen) -> Void) {
    let screen = Screen()
    prepare(screen)
    screen.downloader.finish()
}

show { $0.start() }           // 関数を抜けると deinit が動く
show { $0.startLeaking() }    // deinit は最後まで動かない
```

Swift はクラスのインスタンスごとに「何か所から使われているか」を数え、0 になった瞬間に解放します（ARC）。あとから回収する仕組みはないので、`Screen` → `Downloader` → クロージャ → `Screen` と輪になると、誰も使っていなくても 0 になりません。`[weak self]` は、数に入れずに `self` を参照します。相手が解放されれば `nil` になるので、中身は Optional です。

クロージャの中で `self` を省くと `reference to property 'title' in closure requires explicit use of 'self' to make capture semantics explicit` と止められるのは、この握り合いに気づかせるためです。`map` のようにその場で終わるクロージャや、構造体の `self` では、輪ができないので `[weak self]` は要りません。

### プロトコル拡張が上書きされないとき

> 独自に書いたはずのメソッドが無視され、既定の実装が動く理由を読み解く。

```swift
protocol Exporter {
    func header() -> String                       // 要件として宣言している
}
extension Exporter {
    func header() -> String { "既定の見出し" }
    func footer() -> String { "既定の末尾" }      // 拡張にだけある
}

struct CSVExporter: Exporter {
    func header() -> String { "id,name" }
    func footer() -> String { "# 以上" }
}

let csv = CSVExporter()
let exporter: any Exporter = csv
print(csv.footer())          // CSVExporter の「# 以上」
print(exporter.header())     // CSVExporter の「id,name」
print(exporter.footer())     // 拡張の「既定の末尾」が呼ばれる
```

プロトコルの本体に宣言したメソッドは、実行時に中身の型を見て選ばれます。拡張にだけあるメソッドは、コンパイル時に変数の型だけで決まります。`exporter` の型は `any Exporter` なので、`footer` は拡張の実装に固定され、警告も出ません。差し替えられてよいメソッドは、必ずプロトコルの本体にも宣言します。

拡張には `where` で条件を付けられます。

```swift
protocol SQLValue { var sql: String { get } }
extension Int: SQLValue { var sql: String { String(self) } }
extension String: SQLValue {
    var sql: String { "'" + replacing("'", with: "''") + "'" }
}
extension Array: SQLValue where Element: SQLValue {      // 中身が SQLValue の配列だけ
    var sql: String { "(" + map(\.sql).joined(separator: ", ") + ")" }
}

print([1, 2].sql)                      // 要素の sql をかっこでまとめる
print([["Ann"], ["O'Brien"]].sql)      // 配列の配列にも、同じ規則が内側から当てはまる
// [1.5].sql                           // Double は SQLValue ではないのでコンパイルエラー
```

標準ライブラリの配列も、要素が `Equatable` のときだけ `==` で比べられ、`Codable` のときだけ JSON にできます。同じ書き方で定義されています。

### ~Copyable で複製できない値を作る

> 閉じ忘れや二重の確定を、実行時の確認ではなくコンパイルエラーで防ぐ。

Swift 5.9 以降の機能です。

```swift
struct Transaction: ~Copyable {
    private let id: Int

    init(id: Int) {
        self.id = id
        print("BEGIN \(id)")
    }
    borrowing func run(_ sql: String) { print("\(id): \(sql)") }   // 借りて使うだけ
    consuming func commit() {                                      // 呼ぶと値がなくなる
        print("COMMIT \(id)")
        discard self                                               // deinit を動かさない
    }
    deinit { print("ROLLBACK \(id)") }                             // commit しなかったとき
}

struct InvalidName: Error {}

func register(_ name: String) throws {
    let tx = Transaction(id: 1)
    tx.run("INSERT INTO users …")
    if name.isEmpty { throw InvalidName() }   // ここで抜けると ROLLBACK
    tx.commit()
    // tx.run("…")                            // commit の後では使えない
}

try register("Ann")       // BEGIN、INSERT、COMMIT の順
try? register("")         // BEGIN、INSERT、ROLLBACK の順
```

普通の構造体は、代入や引数渡しで複製されます。`~Copyable` を付けると複製できなくなり、値の持ち主が常に 1 か所に決まります。そのため、クラスでなくても `deinit` を書け、持ち主がいなくなった時点で後始末が動きます。`commit` の後に `tx` を使うと、`'tx' used after consume` というエラーになります。

引数で受け取るときは、`borrowing`（借りる）、`inout`（借りて書き換える）、`consuming`（引き取る）のどれかを必ず書きます。`discard self` を使えるのは、数値のように後始末の要らないプロパティだけを持つ型です。`String` やクラスを持つ型では `can only 'discard' type 'Transaction' if it contains trivially-destroyed stored properties at this time` になります。ファイル、ロック、接続のように 1 つしかないものに使い、データを運ぶ構造体には付けません。

### アクターに await の間だけ割り込まれる

> 同じ画像を同時に頼まれても、取りに行く通信を 1 回で済ませる。

```swift
actor UserNames {
    private var cache: [Int: String] = [:]
    private var running: [Int: Task<String, Never>] = [:]
    private(set) var requests = 0

    func slow(_ id: Int) async -> String {
        if let name = cache[id] { return name }
        let name = await fetch(id)            // ここで、ほかの呼び出しが入ってくる
        cache[id] = name
        return name
    }

    func name(_ id: Int) async -> String {
        if let task = running[id] { return await task.value }
        let task = Task { await fetch(id) }
        running[id] = task                    // await より前に登録しておく
        return await task.value
    }

    private func fetch(_ id: Int) async -> String {
        requests += 1
        try? await Task.sleep(for: .milliseconds(100))    // 通信の代わり
        return "user\(id)"
    }
}

func demo() async {
    let names = UserNames()
    async let a = names.slow(1)
    async let b = names.slow(1)
    print(await a, await b, await names.requests)    // b も待ち時間の間に入ってくるので 2 回通信する

    async let c = names.name(2)
    async let d = names.name(2)
    print(await c, await d, await names.requests)    // 増えるのは 1 回だけ
}
await demo()
```

アクターは一度に 1 つの処理しか動かしませんが、`await` で待っている間は別の呼び出しを受け付けます（再入）。待っている間に止めてしまうと、互いを待つアクター同士が固まるためです。`slow` では、2 つの呼び出しがどちらも `cache` に値が入る前に確認を終えます。データが壊れることはなくても、「確認してから書く」という手順は途切れます。

対策は 2 つです。`name` のように、進行中の `Task` を `await` の前に登録します。または、`await` の後で状態をもう一度確かめます。`await` のないメソッドは、途中で割り込まれることがありません。状態をまとめて変える部分は、`async` を付けないメソッドに分けます。

### Sendable と Mutex で共有を守る

> 複数の処理から同時に書き換えられる変数を、コンパイルの時点で見つける。

Swift 6 の言語モードで検査されます。`swiftc -swift-version 6` か、`Package.swift` の先頭を `// swift-tools-version: 6.0` 以降にすると有効になります。

```swift
import Synchronization

final class UnsafeCounter {
    var value = 0
    func add() { value += 1 }
}

final class Counter: Sendable {               // 別のスレッドへ渡してよい型
    private let count = Mutex(0)
    var value: Int { count.withLock { $0 } }
    func add() { count.withLock { $0 += 1 } }
}

func countAll() async -> Int {
    let counter = Counter()                   // UnsafeCounter() に替えるとコンパイルエラー
    await withTaskGroup(of: Void.self) { group in
        for _ in 0..<1000 {
            group.addTask { counter.add() }
        }
    }
    return counter.value                      // 全員の終了を待つので、必ず 1000 になる
}

print(await countAll())
```

`Sendable` は、同時に動く処理の間で受け渡しても安全だという印です。中身がすべて `Sendable` の構造体や enum には自動で付き、アクターにも付いています。クラスは参照が共有されるので、`final` で、書き換えられるプロパティがないときだけ名乗れます。`Mutex` は中の値にロックを通してしか触らせないため、`let` で持てば条件を満たします。`Mutex` は Swift 6.0 以降の標準ライブラリにあり、Apple の OS では macOS 15 と iOS 18 以降が要ります。

一瞬で終わる読み書きには `Mutex`、途中で `await` する処理にはアクターを使います。`withLock` の中では `await` できません。画面のコードのように並行処理がほとんどないモジュールでは、Swift 6.2 以降の `swiftSettings: [.defaultIsolation(MainActor.self)]` を `Package.swift` に書くと、印のない宣言がすべてメインスレッドで動く扱いになり、注釈を減らせます。

## 小さな実装例

### ログから遅い URL を探すスクリプト

> 正規表現のグループが型付きのプロパティになり、取り出しの書き間違いが残らない。

アクセスログを標準入力から読み、合計時間の長い URL を 5 つ、平均と最大の時間を付けて表示するスクリプトです。`/users/12` と `/users/34` は同じものとして数えます。`slow.swift` として保存します。

```swift
struct Stat {
    var count = 0
    var errors = 0
    var total = 0
    var slowest = 0

    mutating func add(_ ms: Int, failed: Bool) {
        count += 1
        total += ms
        slowest = max(slowest, ms)
        if failed { errors += 1 }
    }
}

let format = #/^\S+ (?<method>[A-Z]+) (?<path>\S+) (?<status>\d{3}) (?<ms>\d+)ms$/#
let number = #/\/\d+/#
var stats: [String: Stat] = [:]
var skipped = 0

while let line = readLine() {
    guard let match = line.wholeMatch(of: format), let ms = Int(match.ms) else {
        skipped += 1
        continue
    }
    let path = match.path.replacing(number, with: "/:id")
    stats["\(match.method) \(path)", default: Stat()].add(ms, failed: match.status.hasPrefix("5"))
}

for (url, stat) in stats.sorted(by: { $0.value.total > $1.value.total }).prefix(5) {
    print(url)
    print("  \(stat.count) 件  平均 \(stat.total / stat.count) ms  最大 \(stat.slowest) ms  失敗 \(stat.errors) 件")
}
if skipped > 0 { print("形の違う行: \(skipped)") }
```

```text
09:00:01 GET /users/12 200 35ms
09:00:01 GET /users/34 200 410ms
09:00:02 POST /orders 500 1200ms
server restarted
```

```sh
swift slow.swift < access.log
```

この 4 行なら、合計の長い `POST /orders`、2 件をまとめた `GET /users/:id` の順に並び、最後に「形の違う行: 1」と出ます。

`#/…/#` は正規表現のリテラルで、文字列ではありません。かっこの対応が崩れていればコンパイルエラーになり、`(?<ms>…)` は `match.ms` という `Substring` のプロパティになります。`match.mss` と書き間違えても、実行する前に見つかります。Swift 6 の言語モードなら `/…/` とだけ書けますが、`swift ファイル名` で動かすスクリプトは既定が Swift 5 のモードなので、`#` を付けています。

`stats[key, default: Stat()].add(…)` は、値を取り出し、書き換え、元の場所へ戻すまでを 1 行で済ませます。`Stat` は構造体なので、`var stat = stats[key]!` と変数に取り出してから `add` すると、書き換わるのは複製だけです。

### SQLite を C の関数のまま呼ぶメモ帳

> C のライブラリに、専用のラッパーを入れずに Swift の文字列と配列を渡す。

一言メモをファイルに保存し、語を指定して探すコマンドです。macOS には SQLite が `SQLite3` というモジュールで入っているので、パッケージは要りません。`memo.swift` として保存します。

```swift
import SQLite3

struct DatabaseError: Error, CustomStringConvertible { let description: String }

// C ではマクロなので、Swift には取り込まれない。「文字列を写し取れ」という印
let SQLITE_TRANSIENT = unsafeBitCast(-1, to: sqlite3_destructor_type.self)

final class Database {
    private var handle: OpaquePointer?

    init(path: String) throws {
        guard sqlite3_open(path, &handle) == SQLITE_OK else { throw lastError }
    }
    deinit { sqlite3_close(handle) }

    private var lastError: DatabaseError {
        DatabaseError(description: String(cString: sqlite3_errmsg(handle)))
    }

    @discardableResult
    func run(_ sql: String, _ values: String...) throws -> [[String]] {
        var statement: OpaquePointer?
        guard sqlite3_prepare_v2(handle, sql, -1, &statement, nil) == SQLITE_OK else { throw lastError }
        defer { sqlite3_finalize(statement) }          // どこで抜けても片づける

        for (i, value) in values.enumerated() {
            sqlite3_bind_text(statement, Int32(i + 1), value, -1, SQLITE_TRANSIENT)
        }
        var rows: [[String]] = []
        while true {
            switch sqlite3_step(statement) {
            case SQLITE_ROW:
                rows.append((0..<sqlite3_column_count(statement)).map { column in
                    sqlite3_column_text(statement, column).map { String(cString: $0) } ?? ""
                })
            case SQLITE_DONE:
                return rows
            default:
                throw lastError
            }
        }
    }
}

let db = try Database(path: "memo.db")
try db.run("CREATE TABLE IF NOT EXISTS memo (body TEXT, at TEXT DEFAULT CURRENT_TIMESTAMP)")

let words = CommandLine.arguments.dropFirst(2).joined(separator: " ")
switch CommandLine.arguments.dropFirst().first {
case "add":
    try db.run("INSERT INTO memo (body) VALUES (?)", words)
case "find":
    let sql = "SELECT at, body FROM memo WHERE body LIKE '%' || ? || '%' ORDER BY at DESC"
    for row in try db.run(sql, words) { print(row.joined(separator: "  ")) }
default:
    print("使い方: memo add 本文 / memo find 語")
}
```

```sh
swiftc memo.swift -o memo
./memo add 牛乳を買う
./memo find 牛乳          # 保存した日時と本文が、新しい順に並ぶ
```

C の関数は、ヘッダーの宣言からそのまま Swift の関数になります。`const char *` の引数には `String` を、`sqlite3 **` のような書き込み先には `&handle` を渡せます。中身が公開されていない C の構造体は `OpaquePointer` になります。C 側の後始末は `deinit` と `defer` に任せると、エラーで抜けても漏れません。

気をつけるのは、渡した文字列の寿命です。Swift が作る C の文字列は、関数の呼び出しが終わると消えます。`sqlite3_bind_text` の最後の引数を `nil` にすると、SQLite は消えたあとの場所を読みに行き、違う文字が保存されることがあります。`SQLITE_TRANSIENT` を渡すと、呼び出し中に写し取ります。Linux で使うときは、ヘッダーの場所を書いた `module.modulemap` を用意し、`Package.swift` に `.systemLibrary` のターゲットとして足します。

### 支出を棒グラフで見る iPhone アプリ

> 保存の形、入力欄、一覧、グラフを、設計ファイルも SQL もなしで 1 つのファイルに書く。

分類と金額を記録し、分類ごとの合計を棒グラフで見るアプリです。[Xcode](/entries/xcode/) で iOS の App プロジェクトを作り、最初からある Swift ファイルを消して、次の 1 つを置きます。iOS 17 以降で動く書き方です。

```swift
import Charts
import SwiftData
import SwiftUI

@Model
final class Expense {
    var category: String
    var yen: Int
    var date: Date

    init(category: String, yen: Int) {
        self.category = category
        self.yen = yen
        self.date = .now
    }
}

@main
struct ExpenseApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView().modelContainer(for: Expense.self)      // 端末に保存する場所を用意する
        }
    }
}

struct ContentView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \Expense.date, order: .reverse) private var expenses: [Expense]
    @State private var category = "食費"
    @State private var yen = 0

    var body: some View {
        NavigationStack {
            Form {
                Chart(expenses) { expense in
                    BarMark(x: .value("金額", expense.yen), y: .value("分類", expense.category))
                }
                .frame(height: 160)

                Section("追加") {
                    Picker("分類", selection: $category) {
                        ForEach(["食費", "交通", "趣味"], id: \.self) { Text($0) }
                    }
                    TextField("金額", value: $yen, format: .number)
                        .keyboardType(.numberPad)
                    Button("記録する") {
                        context.insert(Expense(category: category, yen: yen))
                        yen = 0
                    }
                    .disabled(yen <= 0)
                }
                Section("記録") {
                    ForEach(expenses) { expense in
                        LabeledContent(expense.category, value: "\(expense.yen) 円")
                    }
                    .onDelete { offsets in
                        for i in offsets { context.delete(expenses[i]) }
                    }
                }
            }
            .navigationTitle("合計 \(expenses.reduce(0) { $0 + $1.yen }) 円")
        }
    }
}
```

「記録する」を押すと、一覧、グラフ、見出しの合計がそろって変わり、アプリを閉じても記録は残ります。書いたのは `context.insert` の 1 行だけで、保存も画面の更新も指示していません。`@Query` は保存された `Expense` の並びで、増えたり減ったりすると、それを読んでいる `body` がもう一度評価されます。同じ分類の `BarMark` は、1 本の棒に積み重なります。

`@Model` と `@main` は同じ `@` でも別のものです。`@Model` はマクロで、コンパイル時にクラスへコードを書き足し、保存と変更の追跡をできるようにします。Xcode で `@Model` を右クリックして Expand Macro を選ぶと、足されたコードを読めます。`@main` は、プログラムの始まりを示すだけの印です。`final class` を `struct` に変えると `@Model` は使えません。同じ 1 件を複数の画面から指すため、参照型である必要があります。

## ライブラリと組み合わせる

### @Observable で状態と画面を分ける

> 通信や絞り込みをクラスに移し、画面には「何を見せるか」だけを残す。

SwiftUI と Observation は Xcode に同梱されています。iOS 17、macOS 14 以降の書き方です。

```swift
import SwiftUI

struct Repo: Decodable, Identifiable {
    let id: Int
    let name: String
    let stargazersCount: Int
}

@Observable @MainActor
final class RepoStore {
    private(set) var repos: [Repo] = []
    private(set) var message: String?
    var query = ""

    var results: [Repo] {
        query.isEmpty ? repos : repos.filter { $0.name.localizedCaseInsensitiveContains(query) }
    }

    func load() async {
        struct Page: Decodable { let items: [Repo] }
        let url = URL(string: "https://api.github.com/search/repositories?q=language:swift&sort=stars")!
        let decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .convertFromSnakeCase     // stargazers_count → stargazersCount
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            repos = try decoder.decode(Page.self, from: data).items
            message = nil
        } catch {
            message = error.localizedDescription
        }
    }
}

struct RepoList: View {
    @State private var store = RepoStore()

    var body: some View {
        NavigationStack {
            List(store.results) { repo in
                LabeledContent(repo.name, value: "★ \(repo.stargazersCount)")
            }
            .overlay {
                if let message = store.message {
                    ContentUnavailableView("読み込めません", systemImage: "wifi.slash", description: Text(message))
                }
            }
            .navigationTitle("Swift のリポジトリ")
            .searchable(text: $store.query)
            .task { await store.load() }             // 表示されたら始まり、消えたら取り消される
            .refreshable { await store.load() }      // 引っ張って更新
        }
    }
}
```

UIKit では、値が変わるたびに `label.text = …` や `tableView.reloadData()` を自分で呼びます。[SwiftUI](/entries/swiftui/) では、`body` が `@Observable` のどのプロパティを読んだかが記録され、それが変わったときだけ `body` をもう一度評価します。検索欄に文字を入れると `query` が変わり、それを使う `results` が計算し直され、一覧が絞り込まれます。`load` はただの非同期メソッドなので、画面を作らずにテストできます。iOS 16 以前も対象にするなら、`ObservableObject` と `@Published` を使います。

`.frame` や `.border` のような修飾は設定ではなく、今の画面を包んだ新しい画面を返すメソッドです。そのため、書く順番で見た目が変わります。

```swift
Text("Title").frame(width: 100).border(Color.gray)    // 幅 100 の枠に線が付く
Text("Title").border(Color.gray).frame(width: 100)    // 文字の周りだけに線が付く
```

### Hummingbird 2 で API を作る

> `Codable` の型を返すだけで JSON になり、共有する状態はアクターが守る。

Swift の標準ライブラリに HTTP サーバーはありません。代表的なフレームワークは Vapor と Hummingbird で、ここでは部品の少ない Hummingbird 2 を使います。Swift 6.2 以降が要ります。

```sh
mkdir notes && cd notes
swift package init --type executable
swift package add-dependency https://github.com/hummingbird-project/hummingbird.git --from 2.0.0
swift package add-target-dependency Hummingbird notes --package hummingbird
```

macOS では、`Package.swift` の `name` の次に `platforms: [.macOS(.v14)],` を足します。`Sources` の中に作られた Swift ファイルを消し、同じ場所に `main.swift` を置きます。

```swift
import Hummingbird

struct Note: ResponseEncodable {
    let id: Int
    let title: String
}
struct NewNote: Decodable { let title: String }

actor NoteStore {
    private var titles = [1: "買い物"]

    func find(_ id: Int) -> Note? { titles[id].map { Note(id: id, title: $0) } }
    func add(_ title: String) -> Note {
        let id = titles.count + 1
        titles[id] = title
        return Note(id: id, title: title)
    }
}

func buildRouter(store: NoteStore) -> Router<BasicRequestContext> {
    let router = Router()
    router.add(middleware: LogRequestsMiddleware(.info))

    router.get("notes/{id}") { _, context -> Note in
        let id = try context.parameters.require("id", as: Int.self)      // 数値でなければ 400
        guard let note = await store.find(id) else {
            throw HTTPError(.notFound, message: "見つかりません")
        }
        return note
    }
    router.post("notes") { request, context -> EditedResponse<Note> in
        let new = try await request.decode(as: NewNote.self, context: context)
        return EditedResponse(status: .created, response: await store.add(new.title))
    }
    return router
}

let app = Application(
    router: buildRouter(store: NoteStore()),
    configuration: .init(address: .hostname("127.0.0.1", port: 8080))
)
try await app.runService()
```

```sh
swift run
curl 127.0.0.1:8080/notes/1                        # id と title の入った JSON が返る
curl 127.0.0.1:8080/notes -d '{"title":"掃除"}'    # 201 と、追加した 1 件が返る
```

ハンドラーは同時に何件も動くので、最上位の `var titles` をその中で書き換えるコードは、Swift 6 の言語モードではコンパイルエラーになります。`actor` に入れると、`await store.add(…)` の形で 1 件ずつ触れます。`request.decode` は、JSON の項目が足りないときや型が違うときに `HTTPError(.badRequest)` を投げるため、入力の検査をハンドラーに書かずに 400 が返ります。

ミドルウェアは、足した行より後に登録したルートにだけ働きます。`router.add(middleware:)` を最後に書くと、記録は 1 件も出ません。テストでは同梱の `HummingbirdTesting` を使い、`app.test(.router) { client in … }` でサーバーを立てずにルートを直接呼びます。

### ArgumentParser でコマンドを作る

> プロパティの宣言から、引数の解析、型の変換、`--help` の文面をまとめて作る。

```sh
mkdir biggest && cd biggest
swift package init --type executable
swift package add-dependency https://github.com/apple/swift-argument-parser --from 1.8.0
swift package add-target-dependency ArgumentParser biggest --package swift-argument-parser
```

フォルダーの中から大きいファイルを探すコマンドです。`Sources` の中に作られた Swift ファイルを、次の内容に置き換えます。

```swift
import ArgumentParser
import Foundation

enum OutputFormat: String, ExpressibleByArgument, CaseIterable { case text, json }

struct FoundFile: Encodable {
    let path: String
    let bytes: Int
}

@main
struct Biggest: ParsableCommand {
    static let configuration = CommandConfiguration(abstract: "大きいファイルを順に並べる。")

    @Argument(help: "調べるフォルダー")
    var folder = "."

    @Option(name: .shortAndLong, help: "表示する件数")
    var count = 10

    @Option(help: "出力の形")
    var format: OutputFormat = .text

    @Flag(help: "隠しファイルも調べる")
    var all = false

    func validate() throws {
        guard count > 0 else { throw ValidationError("--count は 1 以上にしてください") }
    }

    func run() throws {
        let keys: Set<URLResourceKey> = [.fileSizeKey, .isRegularFileKey]
        let files = FileManager.default.enumerator(
            at: URL(fileURLWithPath: folder),
            includingPropertiesForKeys: Array(keys),
            options: all ? [] : [.skipsHiddenFiles]
        )
        var found: [FoundFile] = []
        while let url = files?.nextObject() as? URL {
            let values = try url.resourceValues(forKeys: keys)
            guard values.isRegularFile == true, let bytes = values.fileSize else { continue }
            found.append(FoundFile(path: url.path, bytes: bytes))
        }
        let top = found.sorted { $0.bytes > $1.bytes }.prefix(count)

        switch format {
        case .text: for file in top { print(file.bytes, file.path) }
        case .json: print(String(decoding: try JSONEncoder().encode(Array(top)), as: UTF8.self))
        }
    }
}
```

```sh
swift run biggest --help
swift run biggest ~/Downloads --count 3 --format json
```

素の書き方では、`CommandLine.arguments` の配列から `--count` を探し、次の文字列を `Int` に変え、失敗したら使い方を表示するところまで自分で書きます。ここでは、変数名が `--count` に、型が変換の規則に、初期値が「省略できる」という印になります。`var folder: String` と初期値を消せば、必須の引数に変わります。`enum` に `ExpressibleByArgument` を付けると、`text` と `json` 以外の値は受け付けません。

`run` を `async` にするときは、`ParsableCommand` を `AsyncParsableCommand` に替えます。替え忘れると、`run` は呼ばれず使い方だけが表示されます。ファイル名を `main.swift` にすると、`'main' attribute cannot be used in a module that contains top-level code` になります。`main.swift` は、上から順に実行するファイルとして扱われるためです。

### Swift Testing で表からテストを作る

> 入力と期待値の組を並べ、1 つの関数を別々のテストとして同時に走らせる。

Swift 6 以降のツールチェーンに同梱されています。`swift package init --type library --name Shop` で作った `Shop` パッケージの例です。

```swift
// Sources/Shop/Shop.swift
public enum CouponError: Error { case expired, unknown }

public struct Cart {
    public var prices: [Int]
    public init(prices: [Int]) { self.prices = prices }

    public func total(coupon: String? = nil) throws -> Int {
        let sum = prices.reduce(0, +)
        return switch coupon {
        case nil: sum
        case "TEN": sum * 9 / 10
        case "HALF": sum / 2
        case "OLD": throw CouponError.expired
        default: throw CouponError.unknown
        }
    }
}
```

```swift
// Tests/ShopTests/ShopTests.swift
import Testing
import Shop

@Suite("クーポン")
struct CouponTests {
    let cart = Cart(prices: [1200, 800])          // テスト 1 件ごとに作り直される

    @Test("値引き後の金額", arguments: [("TEN", 1800), ("HALF", 1000)])
    func discount(code: String, expected: Int) throws {
        #expect(try cart.total(coupon: code) == expected)
    }

    @Test("期限切れは使えない")
    func expired() {
        #expect(throws: CouponError.expired) { try cart.total(coupon: "OLD") }
    }

    @Test("最初の商品")
    func firstItem() throws {
        let first = try #require(cart.prices.first)   // nil ならここでテストを止める
        #expect(first == 1200)
    }
}
```

```sh
swift test
```

以前からある XCTest では、`XCTestCase` を継承し、`test` で始まる名前を付け、`XCTAssertEqual` や `XCTAssertNil` を使い分けました。Swift Testing の `#expect` はマクロで、中に書いた普通の式を読み取り、失敗したときに式と途中の値を表示します。`arguments` に渡した組は 1 件ずつ別のテストになるので、`HALF` だけが失敗したと分かります。

配列を 2 つ渡して `arguments: codes, totals` と書くと、対応する組ではなく、すべての組み合わせが試されます。先頭から順に組にするなら `zip(codes, totals)` と書きます。テストは既定で並行して動くため、同じファイルやグローバル変数を書き換えるものは `@Suite(.serialized)` で順番に動かします。
