---
can:
  - { text: 文字列をそのまま受け渡せる約 11 KB の Wasm を作り、Web ページから呼べる, see: 文字列をそのまま渡せる WasmGC }
  - { text: 状態、更新、表示の 3 つを書いて、ブラウザの画面を組み立てられる, see: Rabbita 0.20 で画面を作る }
  - { text: 通信のヘッダーのようなバイト列を、位置の計算なしでビット単位に読み取れる, see: ビット単位で分解するパターン }
  - { text: 検索式や設定ファイルのような、自分用の小さな書式を読むプログラムを書ける, see: 検索欄の書式を読むフィルター }
  - { text: 並べて動かした仕事が 1 つ失敗したら、残りも片付けてから止められる, see: await を書かない async 関数 }
note: 1 ファイルの例は `demo.mbtx` に保存し、`moon run --target js demo.mbtx` で動かします（要 Node.js）。`---` の間は使うパッケージ、`debug` は値を構造ごと表示する関数です。
checked: 公式コンパイラ（npm の @moonbit/moonc-worker 0.1.202611201）で、標準ライブラリの 2026-12-25 時点のソースと一緒にビルドし、Node.js 22.24 と Chromium 159 で実行。Rabbita は 0.20.0。moon と warren のコマンド、mooncakes.io からの取得、`pkgtype` の判定はこの環境では動かせず、公式文書とソースで確認。ブラウザの対応版は MDN のデータによる
---

## この言語ならではの書き方

### JSON の形で場合分けする

> 受け取った JSON の形と中身を、`match` の 1 行で同時に確かめて取り出す。

```moonbit
fn describe(event : Json) -> String {
  match event {
    { "type": "push", "commits": [{ "message": String(first), .. }, .. rest], .. } =>
      "push: \{first}（ほか \{rest.length()} 件）"
    { "type": "issue", "title": String([.. "[security]", .. title]), .. } =>
      "至急: \{title.trim()}"
    { "type": "issue", "title": String(title), "assignee"? : None, .. } =>
      "担当者なし: \{title}"
    { "type": "deploy", "ok": true, "seconds": Number(s, ..), .. } => "deploy: \{s} 秒"
    _ => "対象外"
  }
}

fn main {
  let events : Array[Json] = [
    { "type": "push", "commits": [{ "message": "直した" }, { "message": "wip" }] },
    { "type": "issue", "title": "[security] 鍵が漏れている", "assignee": "ann" },
    { "type": "issue", "title": "色を変える" },
    { "type": "deploy", "ok": true, "seconds": 12.5 },
    { "type": "push", "commits": [] },
  ]
  for event in events {
    println(describe(event))
  }
}
// push: 直した（ほか 1 件）
// 至急: 鍵が漏れている
// 担当者なし: 色を変える
// deploy: 12.5 秒
// 対象外
```

`Json` は標準の型で、オブジェクトは `{ キー: パターン }`、配列は `[ ]`、文字列は `String( )` の形で照合します。入れ子の奥にある `message` も 1 行で届き、形が違えば次の行へ進みます。`"assignee"? : None` は「キーがないとき」です。文字列も配列と同じように分けられ、`[.. "[security]", .. title]` は先頭が決まった文字で始まるものに合います。外から届いた文字列は、`@json.parse` で `Json` に直してから渡します。

`_` の行を消すと、扱っていない形をコンパイラが並べて知らせ、ビルドが止まります。次はその一部です。

```text
Partial match, some hints:
Object({ "type": Null | True | False, .. })
Object({ "type"? : None, .. })
```

同じ形の JSON を何か所でも使うなら、構造体に `#derive(FromJson)` を付けて変換するほうが向いています。

### ビット単位で分解するパターン

> 通信パケットのヘッダーを、仕様書の図と同じ並びで書いて読み取る。

```moonbit
fn tcp(segment : BytesView) -> String {
  match segment {
    [u16be(src), u16be(dst), u32be(_), u32be(_),        // ポート、通し番号、確認番号
      u4be(_), u6be(_), u1be(_), u1be(ack), u1be(_), u1be(rst), u1be(syn), u1be(fin), ..] =>
      "TCP \{src} → \{dst} ack=\{ack} rst=\{rst} syn=\{syn} fin=\{fin}"
    _ => "TCP ヘッダーが途中で切れている"
  }
}

fn describe(packet : BytesView) -> String {
  match packet {
    [u4be(4), u4be(5), u8be(_), u16be(size), u32be(_),  // IPv4 で、ヘッダーが 20 バイト
      u8be(ttl), u8be(6), u16be(_),                     // 6 は TCP
      u8be(a), u8be(b), u8be(c), u8be(d), u32be(_), .. rest] =>
      "\{a}.\{b}.\{c}.\{d} \{size}B TTL=\{ttl} \{tcp(rest)}"
    [u4be(6), ..] => "IPv6"
    _ => "対象外"
  }
}

fn main {
  let packet =
    b"\x45\x00\x00\x28\x1c\x46\x40\x00\x40\x06\x00\x00\xc0\xa8\x01\x0a\x5d\xb8\xd8\x22" +
    b"\xc3\x50\x01\xbb\x00\x00\x00\x01\x00\x00\x00\x00\x50\x02\xff\xff\x00\x00\x00\x00"
  println(describe(packet))
  println(describe(packet[:30]))
}
// 192.168.1.10 40B TTL=64 TCP 50000 → 443 ack=0 rst=0 syn=1 fin=0
// 192.168.1.10 40B TTL=64 TCP ヘッダーが途中で切れている
```

`u16be(src)` は「16 ビットを符号なし、上の桁から（big endian）読んで `src` に入れる」という意味です。幅は 1 から 64 ビットまで書けるので、1 バイトに詰め込まれた TCP のフラグも、シフトやマスクなしで 1 つずつ名前が付きます。`u4be(4)` のように値を書けば、その値のときだけ合います。長さが足りなければ合わないだけなので、範囲の外を読む心配もありません。

最後の `..` を忘れると、残りが 1 バイトでもあるときは合わなくなります。バイトの順が逆の形式（PC のメモリ上の値や BMP など）には `u16le` を使います。`le` は 8 の倍数の幅で使います。

### 正規表現ごとに分かれる lexmatch

> 正規表現を `match` のように並べ、書き間違いは実行する前に見つける。

```moonbit
---
import { "moonbitlang/core/string" }
---

const DIGITS : Regex = re"[[:digit:]]+"
const NAME : Regex = re"[[:alpha:]_]+"

fn read(line : String) -> String {
  lexmatch line {
    (re"^#", after=_) => "コメント"
    re"^" + (NAME as key) + re" *= *" + (DIGITS as n) + (re"ms|s" as unit) + re"$" => {
      let value = @string.parse_int(n) catch { _ => 0 }
      "\{key}: \{if unit is "s" { value * 1000 } else { value }} ミリ秒"
    }
    (re"^" + (NAME as key) + re" *= *", after=rest) => "\{key}: 文字列 \{rest}"
    _ => "読めない行"
  }
}

fn main {
  for line in ["# 設定", "timeout = 30s", "interval=250ms", "name = web", "= 1"] {
    println(read(line))
  }
}
// コメント
// timeout: 30000 ミリ秒
// interval: 250 ミリ秒
// name: 文字列 web
// 読めない行
```

`re"…"` は文字列ではなく `Regex` 型の値で、`+` でつなげます。長い正規表現も、名前を付けた部品から組み立てられます。`as key` を付けた部分は、番号ではなく普通の変数として取り出せます。`after=rest` は、合った部分より後ろの残りです。

正規表現はコンパイルのときに調べられます。よくある `\d` は使えない書き方なので、実行する前にこう言われます。

```text
Invalid regex pattern: Regex syntax error: The escape '\d' is not supported.
Use the POSIX character class '[[:digit:]]' instead.
```

合うかどうかだけを知りたいときは、`if line =~ re"^#" { … }` で足ります。実行時に受け取った文字列は、`lexmatch` のパターンには書けません。

### 置き場所で型が変わるリテラル

> 同じ `[72, 105]` や内包表記から、配列、バイト列、JSON を作り分ける。

```moonbit
fn main {
  let numbers = [72, 105]
  let bytes : Bytes = [72, 105]
  let json : Json = [72, 105]
  debug(numbers)              // [72, 105]
  debug(bytes)                // <Bytes: [0x48, 0x69]>
  println(json.stringify())   // [72,105]

  let stock : Map[String, Int32] = { "本": 3, "ペン": 0, "紙": 12 }
  let rows : Json = [ for name, n in stock if n > 0 => { "name": name, "count": n } ]
  println(rows.stringify())   // [{"name":"本","count":3},{"name":"紙","count":12}]

  let masked : String = [ for c in "090-1234" => if c is '0'..<='9' { '*' } else { c } ]
  println(masked)             // ***-****

  let lines = ["a=1", "#x", "b=2"]
  let keys = [ for line in lines if line is [.. key, '=', _] => key.to_owned() ]
  debug(keys)                 // ["a", "b"]
}
```

`[ ]` や `{ }` は、代入先や引数の型を見てから何になるかが決まります。`Json` の場所に書けば JSON になるので、文字列として組み立てて変換する手間がありません。`[ for … if … => … ]` は内包表記で、できあがりを `String` や `Json` にもできます。`if` の中の `is` で取り出した `key` は、`=>` の右でそのまま使えます。

型が変わるのは、その場に書いたリテラルだけです。いったん `Array` になった変数は変わりません。

```moonbit
let numbers = [72, 105]
let bytes : Bytes = numbers
// Expr Type Mismatch
//         has type : Array[Int]
//         wanted   : Bytes
```

## 一歩進んだ記法

### raise? でエラーの有無を引き継ぐ

> 失敗する関数も失敗しない関数も渡せる共通の処理を、1 つだけ書く。

```moonbit
---
import { "moonbitlang/core/string" }
---

suberror RowError {
  Missing(Int32)
}

fn[T, U] each_row(rows : Array[T], f : (Int32, T) -> U raise?) -> Array[U] raise? {
  [ for i, row in rows => f(i + 1, row) ]    // f の失敗はそのまま外へ伝わる
}

fn labels(rows : Array[String]) -> Array[String] {      // raise がないので失敗しない
  each_row(rows, (n, row) => "\{n}: \{row}")
}

fn prices(rows : Array[String]) -> Array[Int] raise {   // 失敗するかもしれない
  each_row(rows, (n, row) => {
    // 「名前,値段」に分かれなければ、行番号を持たせて失敗する
    guard row.split(",").to_array() is [_, price] else { raise Missing(n) }
    @string.parse_int(price)
  })
}

fn main {
  debug(labels(["本,1200", "のり"]))
  debug(prices(["本,1200", "ペン,300"]))
  debug(prices(["本,1200", "のり"])) catch {
    Missing(n) => println("\{n} 行目に価格がない")
    e => println("読めない値: \{e}")
  }
}
// ["1: 本,1200", "2: のり"]
// [1200, 300]
// 2 行目に価格がない
```

MoonBit では、失敗するかどうかが関数の型に含まれます。`raise?` は「渡された `f` が失敗しうるなら、自分もそうなる」という印です。`labels` が渡す関数は失敗しないので、`labels` に `raise` は要りません。`prices` は失敗しうるので、`raise` を付けないとコンパイルできません。標準の `map` や `filter` も同じ仕組みです。

`each_row` の戻り値を `raise?` でなく `raise` にすると、実際には失敗しない `labels` まで次のように止まります。

```text
Function with error can only be used inside a function with error types in its signature.
```

`raise?` が要るのは、関数を受け取る関数だけです。それ以外では、失敗するなら `raise`、しないなら何も書かないので、宣言を読めばどちらか分かります。

### await を書かない async 関数

> 並べて動かした仕事の 1 つが失敗したら、残りを止めて後始末まで済ませる。

```moonbit
---
import { "moonbitlang/core/async" }
---

suberror LoadError {
  Down(String)
}

async fn load(name : String, ms : Int32) -> String {
  defer println("片付け: \{name}")
  @async.sleep(ms)                    // 通信の代わり。await は書かない
  if name is "在庫" { raise Down(name) }
  println("取得: \{name}")
  name
}

async fn main {
  debug(@async.all([() => load("商品", 30), () => load("価格", 10)]))

  @async.with_task_group(group => {
    group.spawn_bg(() => ignore(load("在庫", 20)))
    group.spawn_bg(() => ignore(load("画像", 500)))
  }) catch {
    Down(name) => println("\{name}が落ちたので中止")
    e => raise e
  }

  debug(@async.with_timeout_opt(20, () => load("広告", 300)))
}
```

```text
取得: 価格
片付け: 価格
取得: 商品
片付け: 商品
["商品", "価格"]
片付け: 在庫
片付け: 画像
在庫が落ちたので中止
片付け: 広告
None
```

`async` 関数を普通に呼ぶと、終わるまで待って結果が返ります。どこで待つかはコンパイラが型から知っているので、印を付けません。`async` の付いていない普通の関数から呼ぶと `cannot call async function in non-async function` で止まるため、`await` の書き忘れという間違いが起きません。

並べて動かす仕事は、`all` や `with_task_group` のような囲いの中で始めます。囲いは、中の仕事がすべて終わるまで次へ進みません。`在庫` が失敗すると、500 ミリ秒かかるはずの `画像` は途中で取り消されます。そのときも `defer` に書いた後始末は動くので、閉じ忘れたまま裏で動き続ける仕事は残りません。時間切れの `with_timeout_opt` も同じ仕組みで、間に合わなければ `None` です。

`moonbitlang/core/async` は標準ライブラリに入っていますが、2026 年末の時点では実験的な扱いで、書き方が変わることがあります。機能がいちばんそろっているのは `--target native` です。`js` ではファイルの読み書きなどが使えず、`wasm-gc` では動きません。

### 反例を探させる性質テスト

> 「戻せば元と同じ」のような決まりを書き、破る入力を機械に見つけさせる。

```moonbit
---
import {
  "moonbitlang/core/quickcheck",
  "moonbitlang/core/string",
}
---

#derive(Debug, Eq, Arbitrary, Shrink)
struct Item {
  name : String
  count : Int32
}

#derive(Debug)
suberror DecodeError {
  BadShape
}

fn Item::encode(self : Item) -> String {
  "\{self.name}:\{self.count}"
}

fn Item::decode(text : String) -> Item raise {
  // 「名前:個数」に分かれなければ失敗する
  guard text.split(":").to_array() is [name, count] else { raise BadShape }
  { name: name.to_owned(), count: @string.parse_int(count) }
}

fn main {
  let report = @quickcheck.report(
    (item : Item) => Item::decode(item.encode()) == item,
    count=100, max_shrinks=1000, seed=2026,
  )
  debug(report)
}
```

```text
Raised(
  counterexample={ name: ":", count: 0 },
  error=BadShape,
  tests=17,
  size=16,
  shrinks=32,
  shrink_attempts=387,
)
```

17 件目で、名前に `:` を含む品物が見つかりました。`#derive(Arbitrary)` は型からでたらめな値を作る方法を、`#derive(Shrink)` は見つかった値を小さくする方法を用意します。上の結果は 32 回縮めたあとのもので、名前は `:` の 1 文字、個数は 0 と、原因に関係のない部分が落ちています。自分では思いつかない入力を探すのが役目で、期待する値を 1 つずつ書くテストの代わりではありません。

テストとして残すときは、`test` ブロックの中で `@quickcheck.check(…)` を呼びます。反例があれば、そのテストが失敗します。`seed` を決めておくと、同じ版では毎回同じ順に試します。見つかった入力は、普通のテストにも 1 件書き足しておきます。

## 小さな実装例

### 検索欄の書式を読むフィルター

> `tag:wasm -Rust stars>100` のような検索式を読み取り、記事を絞り込む。

よくある検索欄の書き方（`tag:`、`stars>`、`-` で除外、`"…"` で語句）を読み、合う記事の題名を出すプログラムです。`query.mbtx` として保存します。

```moonbit
---
import {
  "moonbitlang/core/lexbuf",
  "moonbitlang/core/string",
}
---

struct Article {
  title : String
  tag : String
  stars : Int32
}

enum Query {
  Word(StringView)
  Tag(StringView)
  Stars(Int32)
  Not(Query)
}

fn next(input : @lexbuf.StringScanner) -> Query? raise {
  lexscan input with longest {
    re"^ +" => next(input)                              // 空白は読み飛ばす
    re"^tag:" + (re"[^ ]+" as name) => Some(Tag(name))
    re"^stars>" + (re"[0-9]+" as n) => Some(Stars(@string.parse_int(n)))
    re"^\"" + (re"[^\"]+" as phrase) + re"\"" => Some(Word(phrase))
    re"^-" => next(input).map(query => Not(query))
    re"^[^ \-][^ ]*" as word => Some(Word(word))
    _ => None
  }
}

fn Query::accepts(self : Query, article : Article) -> Bool {
  match self {
    Word(text) => article.title.contains(text)
    Tag(name) => name == article.tag
    Stars(n) => article.stars > n
    Not(query) => !query.accepts(article)
  }
}

fn search(articles : Array[Article], text : String) -> Array[String] raise {
  let input = @lexbuf.StringScanner(text)
  let queries = []
  while next(input) is Some(query) {
    queries.push(query)
  }
  [ for a in articles if queries.all(query => query.accepts(a)) => a.title ]
}

fn main {
  let articles = [
    { title: "Wasm GC 入門", tag: "wasm", stars: 120 },
    { title: "Wasm で画像処理", tag: "wasm", stars: 40 },
    { title: "Rust から Wasm へ", tag: "rust", stars: 300 },
  ]
  for text in ["tag:wasm stars>100", "Wasm -tag:wasm", "\"Wasm で\"", "-Rust"] {
    debug(search(articles, text)) catch { e => println("読めない式: \{e}") }
  }
}
```

```sh
moon run --target js query.mbtx
```

```text
["Wasm GC 入門"]
["Rust から Wasm へ"]
["Wasm で画像処理"]
["Wasm GC 入門", "Wasm で画像処理"]
```

`lexscan` は、読み終えた位置を `input` に覚えさせながら、先頭から 1 つずつ切り出す構文です。字句解析の道具を別に入れなくても、書式の一覧がそのままプログラムになります。`with longest` は、いくつかの行に合ったとき、いちばん長く読めた行を選びます。`tag:wasm` は `[^ \-][^ ]*` にも同じ長さで合いますが、その場合は上の行が優先です。

最後の正規表現で先頭の `-` を除いているのも、このためです。`^[^ ]+` と書くと、`-tag:wasm` 全体が 1 つの語として長く読めてしまい、除外になりません。

### 2 つの JSON の違いを並べる

> 設定ファイルの新旧を比べ、変わった場所をパス付きで出す。

2 つの JSON を引数で受け取り、増えた項目に `+`、消えた項目に `-`、変わった値に `~` を付けて並べるコマンドです。`jsondiff.mbtx` として保存します。

```moonbit
---
import {
  "moonbitlang/core/env",
  "moonbitlang/core/json",
}
---

fn diff(path : String, old : Json?, new : Json?) -> Unit {
  match (old, new) {
    (Some(Object(a)), Some(Object(b))) => {
      for key, value in a {
        diff("\{path}.\{key}", Some(value), b.get(key))
      }
      for key, value in b {
        if !a.contains(key) { diff("\{path}.\{key}", None, Some(value)) }
      }
    }
    (Some(Array(a)), Some(Array(b))) =>
      for i in 0..<a.length().max(b.length()) {
        diff("\{path}[\{i}]", a.get(i), b.get(i))
      }
    (Some(a), Some(b)) =>
      if a != b { println("~ \{path}: \{a.stringify()} → \{b.stringify()}") }
    (Some(a), None) => println("- \{path}: \{a.stringify()}")
    (None, Some(b)) => println("+ \{path}: \{b.stringify()}")
    (None, None) => ()
  }
}

fn main {
  guard @env.args() is [.., old, new] else {
    println("JSON を 2 つ渡してください")
    return
  }
  try diff("$", Some(@json.parse(old)), Some(@json.parse(new))) catch {
    e => println("JSON として読めない: \{e}")
  }
}
```

比べるのは次の 2 つです。

```text
old.json  { "port": 3000, "tls": { "on": false }, "hosts": ["a", "b"], "debug": true }
new.json  { "port": 8080, "tls": { "on": false, "cert": "x.pem" }, "hosts": ["a", "c", "d"] }
```

```sh
moon run --target js jsondiff.mbtx "$(cat old.json)" "$(cat new.json)"
```

```text
~ $.port: 3000 → 8080
+ $.tls.cert: "x.pem"
~ $.hosts[1]: "b" → "c"
+ $.hosts[2]: "d"
- $.debug: true
```

`(old, new)` を組にして、「両方オブジェクト」「両方配列」「片方だけある」を 1 つの `match` に並べています。辞書と配列の `get` は、どちらも「ないかもしれない値」（`Json?`）を返します。それをそのまま次の `diff` に渡せるので、長さの違う配列も、片方にしかないキーも、特別扱いは要りません。引数も配列なので、`[.., old, new]` で最後の 2 つを取り出せます。

配列は番号どうしで比べます。先頭に 1 つ足しただけでも、後ろがすべて「変わった」と出ます。

## ライブラリと組み合わせる

### 文字列をそのまま渡せる WasmGC

> 変換の JavaScript を挟まずに、ブラウザのページから MoonBit の関数を呼ぶ。

`moon new` で作ったプロジェクトに `contrast` フォルダーを作り、2 つのファイルを置きます。背景色を受け取り、読みやすい文字色（黒か白）を返す関数です。

```moonbit
// contrast/moon.pkg
import {
  "moonbitlang/core/math",
  "moonbitlang/core/string",
}

pkgtype(kind: "foreign_library")

options(
  link: { "wasm-gc": { "use-js-builtin-string": true } },
)
```

```moonbit
// contrast/contrast.mbt
const HEX : Regex = re"[0-9a-fA-F]{2}"

fn channel(hex : StringView) -> Double {
  let value = @string.parse_int(hex, radix=16) catch { _ => 0 }
  let c = value.to_double() / 255.0
  if c <= 0.04045 { c / 12.92 } else { @math.pow((c + 0.055) / 1.055, 2.4) }
}

#export_name("text_color")
pub fn text_color(background : String) -> String {
  lexmatch background {
    re"^#" + (HEX as r) + (HEX as g) + (HEX as b) + re"$" => {
      let light = 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
      if light > 0.179 { "#000000" } else { "#ffffff" }    // 明るい背景には黒
    }
    _ => "色ではない: \{background}"
  }
}
```

```sh
moon build --target wasm-gc --release contrast
```

`foreign_library` は「外から呼ばれる部品」として作る指定で、`#export_name` を付けた関数だけが JavaScript から見えます。ビルドが終わると、できた `.wasm` の場所が表示されます。それを `contrast.wasm` という名前で次の `index.html` と同じ場所に写し、`python3 -m http.server` などで配信して開きます。

```html
<!doctype html>
<meta charset="utf-8">
<input type="color" id="bg" value="#1d4ed8">
<p id="sample" style="padding: 1em">この文字は読めますか</p>

<script type="module">
  const { instance } = await WebAssembly.instantiateStreaming(
    fetch("contrast.wasm"), {}, { builtins: ["js-string"], importedStringConstants: "_" });
  const { text_color } = instance.exports;

  const bg = document.getElementById("bg");
  const paint = () => {
    const color = text_color(bg.value);        // 文字列がそのまま渡り、返ってくる
    Object.assign(document.getElementById("sample").style, { background: bg.value, color });
  };
  bg.addEventListener("input", paint);
  paint();
</script>
<!-- #1d4ed8 では白い文字、#fde68a を選ぶと黒い文字になる -->
```

多くの言語の Wasm では、文字列を渡すために「メモリの場所と長さ」に直す JavaScript が必要です。たとえば Rust では、wasm-bindgen というツールがそのファイルを作ります。MoonBit の `wasm-gc` はブラウザのメモリ管理（GC）と文字列をそのまま使うので、`instantiateStreaming` を 1 回呼ぶだけで済みます。メモリ管理の部品も入らず、`contrast.wasm` は約 11 KB でした。

文字列を渡す仕組み（JS String Builtins）は新しく、使えるのは Chrome 130、Firefox 134、Safari 26.2 からです。それより前のブラウザも対象にするなら、同じソースを `--target js` で JavaScript に変換します。`use-js-builtin-string` を付け忘れると、MoonBit の文字列は独自の配列になり、呼んだときに `TypeError: type incompatibility when transforming from/to JS` が出ます。

### Rabbita 0.20 で画面を作る

> 起こりうる操作を型として並べ、画面と更新の食い違いをコンパイラに見つけさせる。

[Rabbita](https://github.com/moonbit-community/rabbita) は MoonBit 用の画面フレームワークで、MoonBit のパッケージを集めたサイト mooncakes.io でも使われています。`page.mbtx` の 1 ファイルから始められます。

```sh
moon install moonbit-community/warren   # Rabbita 用の開発サーバー
warren dev page.mbtx                    # http://127.0.0.1:4300 で開く
```

```moonbit
---
import {
  "moonbit-community/rabbita@0.20.0",
  "moonbit-community/rabbita@0.20.0/html",
}
---

using @rabbita {type Val, type Html}
using @html {button, div, input, li, p, ul}

#derive(Eq)
struct Model {
  query : String
  picked : Array[String]
}

enum Msg {
  Search(String)
  Toggle(String)
}

let tools : ReadOnlyArray[String] = ["vite", "vitest", "eslint"]

fn update(model : Model, msg : Msg) -> Model {
  match msg {
    Search(query) => { ..model, query, }
    Toggle(name) if model.picked.contains(name) =>
      { ..model, picked: model.picked.filter(x => x != name) }
    Toggle(name) => { ..model, picked: [..model.picked, name] }
  }
}
```

```moonbit
// page.mbtx の続き
fn app() -> Val[Html] {
  let (model, emit) = @rabbita.create_pure_state({ query: "", picked: [] }, update~)
  model.view(model => {
    let shown = [ for tool in tools if tool.contains(model.query) => tool ]
    div <| [
      input(value=model.query, on_input=emit.map(text => Search(text))),
      ul <| shown.map(name => {
        let mark = if model.picked.contains(name) { "★" } else { "☆" }
        li <| button(on_click=emit(Toggle(name)), "\{mark} \{name}")
      }),
      p <| "\{model.picked.length()} 件を選択中",
    ]
  })
}

fn main {
  @rabbita.new(app).mount("app")
}
// "vi" と入力して vite を押す → ★ vite / ☆ vitest / 1 件を選択中
```

画面はタグの文字列ではなく、`div` や `button` という普通の関数で書きます。`f <| x` は `f(x)` と同じ意味で、入れ子の閉じかっこを減らすための書き方です。`Val[Html]` は「状態が変わると作り直される画面」を表す型です。`update~` は `update=update` の省略形です。

ボタンは状態を直接書き換えず、`Toggle(name)` という値を `emit` で送ります。それを受けて `update` が次の状態を返すと、`view` に渡した関数が画面を作り直します。`Msg` に種類を足すと、`update` の `match` で扱い忘れた場所をコンパイラが知らせます。

Rabbita を使わないときは、触りたいブラウザの機能を 1 つずつ JavaScript で書いて取り込み、いつ書き換えるかも自分で決めます。

```moonbit
extern "js" fn set_text(id : String, text : String) -> Unit =
  #|(id, text) => { document.getElementById(id).textContent = text }
```

`Toggle(name)` の行を `{ model.picked.push(name); model }` と書くと、★ が付かなくなります。Rabbita は新しい `Model` と前の `Model` を `==` で比べ（`#derive(Eq)` はそのためです）、違うときだけ描き直します。同じ配列に足すと前の `Model` の中身も変わり、違いがないと判断されます。
