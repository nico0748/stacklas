---
can:
  - { text: 例外の後始末や見回りの処理を書かずに、落ちた部分だけが作り直されるサーバーを組める, see: 落ちた見張りだけを作り直す }
  - { text: 1 つのモジュールを、サーバー側のコマンドとブラウザの画面の両方から使える, see: 検索欄の書式をサーバーと画面で使う }
  - { text: 「支払い前に発送する」のような手順の誤りを、コンパイルの時点で止められる, see: 幽霊型で手順の抜けを止める }
  - { text: Erlang の関数を、変換のコードなしに型の付いた関数として呼べる, see: Erlang の値を Gleam の型で受ける }
  - { text: 入力の検査とエラーの場所の表示まで付いた JSON の API を作れる, see: Wisp 2 で JSON の API を作る }
checked: Gleam 1.19.1（Erlang/OTP 29、Node.js 22.24）と Chromium で実行。gleam_stdlib 1.3、gleam_otp 1.3、Lustre 5.8、Wisp 2.2、Mist 6.0。Hex に接続できない環境だったため、パッケージは GitHub の同じ版から入れた（gleam add は実行していない）
---

## この言語ならではの書き方

### use で後始末と早期リターンを書く

> `return` も `for` も `finally` もない言語で、同じ流れを入れ子にせず上から順に書く。

```gleam
import gleam/bool
import gleam/int
import gleam/io
import gleam/list
import gleam/string

fn section(title: String, body: fn() -> a) -> a {
  io.println("<" <> title <> ">")
  let result = body()
  io.println("</" <> title <> ">")          // body が終わってから動く
  result
}

fn discount(price: Int, member: Bool) -> Int {
  use <- bool.guard(when: price < 1000, return: price)   // 真ならここで抜ける
  use <- bool.guard(when: !member, return: price)
  price - 100
}

pub fn main() {
  let total = {
    use <- section("cart")                  // section("cart", fn() { … })
    discount(1200, True) + discount(800, True)
  }                                         // <cart> </cart> と表示
  io.println(int.to_string(total))          // 1900

  let seats = {
    use row <- list.flat_map(["A", "B"])    // list.flat_map([…], fn(row) { … })
    use number <- list.map([1, 2])
    row <> int.to_string(number)
  }
  io.println(string.join(seats, " "))       // A1 A2 B1 B2
}
```

`use 変数 <- 関数(引数)` は `関数(引数, fn(変数) { 以下全部 })` に置き換わるだけの構文です。`Result` 専用ではなく、最後の引数に関数を取るものなら何でも使えます。`bool.guard` は、条件が真なら渡された関数を呼ばずに `return` の値を返すので、早期リターンになります。

「以下全部」はブロックの終わりまで続きます。ループのつもりで `list.each` に使うと、あとの行も毎回動きます。

```gleam
// import は上と同じ
pub fn main() {
  use name <- list.each(["Ann", "Bob"])
  io.println(name)
  io.println("全員に送りました")   // Ann、全員に…、Bob、全員に… と 2 回出る
}
```

上の `total` や `seats` のように `{}` で囲むと、届く範囲がそこで切れます。

### todo で穴を残したまま動かす

> 書いていない部分に入る型をコンパイラに聞きながら、できた所から実行する。

```gleam
import gleam/int
import gleam/io
import gleam/string

pub type Plan {
  Free
  Paid(seats: Int)
}

pub fn parse(line: String) -> Result(Plan, String) {
  case string.split(line, ":") {
    ["free"] -> Ok(Free)
    ["paid", _seats] -> todo as "席数を読む"
    _ -> Error("不明なプラン: " <> line)
  }
}

pub fn price(plan: Plan) -> Int {
  case plan {
    Free -> 0
    Paid(seats:) -> seats * todo
  }
}

pub fn main() {
  let assert Ok(plan) = parse("free")
  io.println(int.to_string(price(plan)))   // 0
  let assert Ok(plan) = parse("paid:3")
  io.println(int.to_string(price(plan)))
}
```

`src/plan.gleam` に置いて `gleam run -m plan` で動かすと、警告は出ますが実行もされます。1 つ目の `0` が出たあと、穴に着いた所で止まります。

```text
warning: Todo found
   ┌─ src/plan.gleam:13:25
   │
13 │     ["paid", _seats] -> todo as "席数を読む"
   │                         ^^^^^^^^^^^^^^^^^^^^ This code is incomplete

Hint: I think its type is `Result(Plan, String)`.
```

```text
runtime error: todo

席数を読む

stacktrace:
  plan.parse src/plan.gleam:13
  plan.main src/plan.gleam:28
```

`todo` はどの型の場所にも置ける式で、`Hint` の行に「ここに入る型」が出ます。`seats * todo` のように式の途中にも置けて、こちらは `Int` と表示されます。`Plan` にバリアントを足して `case` が網羅エラーになったときも、増えた分を `todo` で埋めれば、直した箇所から確かめられます。仕様として通らないはずの場所には、警告の出ない `panic as "理由"` を使います。

### 関数の入ったレコードで切り替える

> インターフェースも型クラスもない言語で、型ごとに違う処理を 1 つの関数へ渡す。

```gleam
import gleam/int
import gleam/io
import gleam/list
import gleam/string

pub type Column(row) {
  Column(title: String, show: fn(row) -> String)
}

pub fn table(rows: List(row), columns: List(Column(row))) -> String {
  let header = list.map(columns, fn(column) { column.title })
  let body = {
    use row <- list.map(rows)
    use column <- list.map(columns)
    column.show(row)                         // フィールドに入った関数を呼ぶ
  }
  [header, ..body] |> list.map(string.join(_, " | ")) |> string.join("\n")
}

pub type Item {
  Item(name: String, price: Int, stock: Int)
}
```

```gleam
pub fn main() {
  let items = [Item("本", 1200, 3), Item("ペン", 300, 0)]
  let name = Column("品名", fn(item: Item) { item.name })
  let price = Column("価格", fn(item: Item) { int.to_string(item.price) <> "円" })
  let status = Column("在庫", fn(item: Item) {
    case item.stock {
      0 -> "売り切れ"
      n -> int.to_string(n)
    }
  })
  io.println(table(items, [name, price]))
  // 品名 | 価格
  // 本 | 1200円
  // ペン | 300円
  io.println(table(items, [name, status]))
  // 品名 | 在庫
  // 本 | 3
  // ペン | 売り切れ
}
```

Gleam には、型に `toString` や「比べ方」を後から取り付ける仕組みがありません。`list.sort` が `by: int.compare` を求めるのも同じ理由で、必要な処理はいつも引数として渡します。複数の処理をまとめて渡したいときに、関数をフィールドに持つレコードを作ります。

1 つの型に 1 通りの実装、という縛りがないので、同じ `Item` に「価格の列」と「在庫の列」を並べたり、テストのときだけ別の関数を入れたりできます。`Column(row)` の型変数があるため、`Item` の表に別の型の列を混ぜるとコンパイルエラーになります。渡す処理が 1 つだけなら、レコードにせず関数をそのまま引数にします。

### コマンドの引数をリストで照合する

> `-p 8080` と `--port=8080` の両方を受け、知らない指定を断る処理を 1 つの `case` に書く。

```sh
gleam add argv
```

```gleam
// src/serve.gleam
import argv
import gleam/int
import gleam/list

pub type Options {
  Options(port: Int, open: Bool, dirs: List(String))
}

fn parse(args: List(String), opts: Options) -> Result(Options, String) {
  case args {
    [] -> Ok(Options(..opts, dirs: list.reverse(opts.dirs)))
    ["--open", ..rest] -> parse(rest, Options(..opts, open: True))
    ["--port=" <> value, ..rest] | ["-p", value, ..rest] ->
      case int.parse(value) {
        Ok(port) -> parse(rest, Options(..opts, port:))   // port: port の省略
        Error(Nil) -> Error("ポートは数字で書いてください: " <> value)
      }
    ["-" as dash <> name, ..] -> Error("知らない指定: " <> dash <> name)
    [dir, ..rest] -> parse(rest, Options(..opts, dirs: [dir, ..opts.dirs]))
  }
}

pub fn main() {
  let defaults = Options(port: 3000, open: False, dirs: [])
  echo parse(argv.load().arguments, defaults)
}
```

```sh
gleam run -m serve -- public -p 8080 --open docs
# Ok(Options(8080, True, ["public", "docs"]))
gleam run -m serve -- --port=http
# Error("ポートは数字で書いてください: http")
gleam run -m serve -- -x
# Error("知らない指定: -x")
```

パターンは、リストの形と文字列の先頭を同時に調べられます。`|` で並べた 2 つの形は、同じ名前の変数を取り出していれば 1 つの処理にまとめられます。設定を変数に代入しながら回すループはなく、更新した `Options` を次の `parse` に渡します。最後の式が自分自身の呼び出しなら、JavaScript に変換しても `while` になり、長いリストでもスタックを使い切りません。

文字列のパターンに書けるのは、決まった文字の「先頭」だけです。`--名前=値` を一度に分けようとすると止まります。

```text
3 │     "--" <> key <> "=" <> value -> Ok(#(key, value))
  │                 ^^^^^^ This pattern is not allowed

A string pattern can only match on a literal string prefix.
```

この場合は `"--" <> pair` で受けてから、`string.split_once(pair, "=")` で分けます。

## 一歩進んだ記法

### 幽霊型で手順の抜けを止める

> 「支払い済みの注文だけ発送できる」を、実行時の検査ではなく型で決める。

```gleam
// src/order.gleam
pub type Draft                       // 値を作れない、目印だけの型
pub type Paid

pub opaque type Order(state) {
  Order(id: String, lines: List(#(String, Int)))
}

pub fn new(id: String) -> Order(Draft) {
  Order(id, [])
}

pub fn add(order: Order(Draft), item: String, price: Int) -> Order(Draft) {
  Order(..order, lines: [#(item, price), ..order.lines])
}

pub fn pay(order: Order(Draft)) -> Result(Order(Paid), String) {
  case order.lines {
    [] -> Error(order.id <> " は空です")
    lines -> Ok(Order(order.id, lines))
  }
}

pub fn ship(order: Order(Paid)) -> String {
  order.id <> " を発送"
}
```

```gleam
// src/shop.gleam
import gleam/result
import order

pub fn main() {
  let draft = order.new("A-1") |> order.add("本", 1200)
  echo order.pay(draft) |> result.map(order.ship)             // Ok("A-1 を発送")
  echo order.pay(order.new("A-2")) |> result.map(order.ship)  // Error("A-2 は空です")
}
```

`Order(state)` の `state` は、どのフィールドにも出てきません。中身は同じで、型の上でだけ `Order(Draft)` と `Order(Paid)` が別物になります。`draft |> order.ship` と書くと、次のように止まります。

```text
The argument is:

    order.Order(order.Draft)

But function expects:

    order.Order(order.Paid)
```

目印を付け替えられるのは `order.gleam` の中だけです。`opaque` を外すと、ほかのモジュールも `Order("A-3", [])` で好きな状態の注文を作れるので、この保証は消えます。目印は実行時には残らないため、`case` で「今どちらか」を調べることもできません。画面に状態を出すなど、値として分岐したいときは、ふつうのバリアントにします。

### Erlang の値を Gleam の型で受ける

> Erlang の標準ライブラリの関数を、型を宣言するだけで Gleam から呼び出す。

Erlang ターゲットだけの書き方です。Gleam の型は、Erlang では決まった形の値になります。

| Gleam | Erlang |
| --- | --- |
| `Ok(x)` / `Error(e)` | `{ok, X}` / `{error, E}` |
| `Enoent`（フィールドなし） | アトム `enoent` |
| `Item("本", 300)` | `{item, <<"本"/utf8>>, 300}` |

この対応に合わせて型を書けば、結果をそのまま `case` で分けられます。

```gleam
// src/checksum.gleam
import gleam/bit_array
import gleam/io

pub type FileError {
  Enoent
  Eacces
  Eisdir
}

@external(erlang, "file", "read_file")       // {ok, Binary} | {error, enoent | …}
fn read_file(path: String) -> Result(BitArray, FileError)

pub type Algorithm {
  Sha256
  Sha512
}

@external(erlang, "crypto", "hash")          // crypto:hash(sha256, Data)
fn hash(algorithm: Algorithm, data: BitArray) -> BitArray

pub fn checksum(path: String) -> String {
  case read_file(path) {
    Ok(data) -> hash(Sha256, data) |> bit_array.base16_encode
    Error(Enoent) -> path <> " がありません"
    Error(Eacces) -> path <> " を読む権限がありません"
    Error(Eisdir) -> path <> " はフォルダーです"
  }
}
```

```gleam
pub fn main() {
  io.println(checksum("hello.txt"))      // 5891B5B522D5…（64 桁。中身は "hello" と改行）
  io.println(checksum("missing.txt"))    // missing.txt がありません
  io.println(checksum("src"))            // src はフォルダーです
  io.println(checksum("hello.txt/a"))    // ここで落ちる
}
```

`@external` に書いた型は、コンパイラが確かめません。`file:read_file` にはほかのエラーもあり、並べ忘れたものが届くと、網羅したはずの `case` が実行時に落ちます。

```text
runtime error: Erlang error

No pattern matched in an Erlang case expression.

unmatched value:
  Error(Enotdir)
```

引数の形が Gleam と合わない関数（文字列を文字のリストで取るものなど）は、`src/` に `.erl` ファイルを置き、そこで形を直してから呼びます。

### 返事の型まで決まったアクター

> 複数の処理が同時に取り合う在庫を 1 つのプロセスに持たせ、売りすぎを防ぐ。

Erlang ターゲットだけの機能です。アクターは、状態を 1 つ持ち、届いたメッセージを 1 件ずつ処理するプロセスです。

```sh
gleam add gleam_otp gleam_erlang
```

```gleam
import gleam/erlang/process.{type Subject}
import gleam/list
import gleam/otp/actor

pub type Message {
  Restock(count: Int)
  Reserve(count: Int, reply: Subject(Result(Int, String)))   // 返事の型まで書く
}

fn handle(stock: Int, message: Message) -> actor.Next(Int, Message) {
  case message {
    Restock(count) -> actor.continue(stock + count)          // 次の状態を返す
    Reserve(count, reply) if count <= 0 -> {                 // 負の数は在庫を増やしてしまう
      process.send(reply, Error("数は 1 以上"))
      actor.continue(stock)
    }
    Reserve(count, reply) if count <= stock -> {
      process.send(reply, Ok(stock - count))
      actor.continue(stock - count)
    }
    Reserve(_, reply) -> {
      process.send(reply, Error("在庫不足"))
      actor.continue(stock)
    }
  }
}
```

```gleam
pub fn main() {
  let assert Ok(started) =
    actor.new(5) |> actor.on_message(handle) |> actor.start
  let stock = started.data                                   // Subject(Message)

  let done = process.new_subject()
  list.each([1, 2, 3, 4], fn(_) {                            // 4 人が同時に 2 個ずつ
    process.spawn(fn() {
      process.send(done, process.call(stock, 100, Reserve(2, _)))
    })
  })
  list.each([1, 2, 3, 4], fn(_) { echo process.receive(done, 100) })
  // Ok(Ok(3))  Ok(Ok(1))  Ok(Error("在庫不足"))  Ok(Error("在庫不足"))

  process.send(stock, Restock(10))
  echo process.call(stock, 100, Reserve(3, _))               // Ok(8)
}
```

5 個の在庫に 8 個の注文が来ても、通るのは 2 人までです（表示の順番は変わることがあります）。

`Subject(Message)` は「`Message` だけを受け取る宛先」です。Erlang の `!` はどんな値でも送れますが、ここで `process.send(stock, 10)` と書くとコンパイルエラーになります。

```text
Expected type:

    Message

Found type:

    Int
```

`process.call` は、返事用の宛先を作って `Reserve(2, _)` の空きに入れ、100 ミリ秒まで待ちます。間に合わないと、`Error` が返るのではなく、呼んだ側のプロセスが落ちます。`handle` の分岐のどこかで返事を送り忘れても型エラーにはならず、この形で現れます。取り合いが起きないデータには、アクターを使わず、ふつうの引数と戻り値で渡します。

## 小さな実装例

### 検索欄の書式をサーバーと画面で使う

> `state:open -label:design` という書式を読む部品を 1 つ書き、両方で同じ結果にする。

課題の一覧を、GitHub の検索欄に似た書式で絞り込むプログラムです。`gleam new app` で作ったプロジェクトの `src/query.gleam` に、書式を読む部分を書きます。

```gleam
import gleam/list
import gleam/string

pub type Term {
  Word(String)
  Field(key: String, value: String)
  Not(Term)
}

pub type Issue {
  Issue(title: String, state: String, labels: List(String))
}

pub fn parse(text: String) -> List(Term) {
  string.split(text, " ") |> list.filter(fn(w) { w != "" }) |> list.map(term)
}

fn term(word: String) -> Term {
  case word, string.split_once(word, ":") {
    "-" <> rest, _ if rest != "" -> Not(term(rest))
    _, Ok(#(key, value)) -> Field(key, value)
    _, Error(Nil) -> Word(word)
  }
}

pub fn matches(issue: Issue, terms: List(Term)) -> Bool {
  use term <- list.all(terms)
  case term {
    Word(word) -> string.contains(issue.title, word)
    Field("state", state) -> issue.state == state
    Field("label", label) -> list.contains(issue.labels, label)
    Field(_, _) -> False
    Not(term) -> !matches(issue, [term])
  }
}
```

コマンドとして使う側は `src/search.gleam` です（`gleam add argv` が必要）。

```gleam
import argv
import gleam/io
import gleam/list
import gleam/string
import query.{Issue}

pub fn main() {
  let terms = query.parse(string.join(argv.load().arguments, " "))
  [
    Issue("ログインできない", "open", ["bug", "auth"]),
    Issue("ログイン画面の色", "open", ["design"]),
    Issue("CSV が文字化けする", "closed", ["bug"]),
  ]
  |> list.filter(query.matches(_, terms))
  |> list.each(fn(issue) { io.println(issue.title) })
}
```

```sh
gleam run -m search -- ログイン state:open -label:design
# ログインできない
```

ブラウザの側は、変換された JavaScript を `search.html` から読み込みます。

```html
<!doctype html>
<meta charset="utf-8">
<input id="q" value="ログイン -label:design" size="40">
<pre id="list"></pre>
<script type="module">
  import { List$Empty, List$NonEmpty } from "./build/dev/javascript/app/gleam.mjs";
  import { Issue$Issue, Issue$Issue$title, matches, parse }
    from "./build/dev/javascript/app/query.mjs";

  // JavaScript の配列を Gleam のリストにする
  const list = (items) =>
    items.reduceRight((rest, item) => List$NonEmpty(item, rest), List$Empty());

  const issues = [
    Issue$Issue("ログインできない", "open", list(["bug", "auth"])),
    Issue$Issue("CSV が文字化けする", "closed", list(["bug"])),
  ];
  const input = document.querySelector("#q");
  function render() {
    const terms = parse(input.value);
    const hits = issues.filter((issue) => matches(issue, terms));
    document.querySelector("#list").textContent = hits.map((i) => Issue$Issue$title(i)).join("\n");
  }
  input.addEventListener("input", render);
  render();
</script>
```

```sh
gleam build --target javascript
python3 -m http.server 4100 --bind 127.0.0.1    # http://localhost:4100/search.html
```

開くと「ログインできない」だけが表示され、欄を `label:bug` に書き換えると 2 件になります。同じ `query.gleam` から、BEAM で動くコードとブラウザで動くコードが出ています。`Term` に新しい種類を足すと、`matches` に分岐を書くまで、どちらの側もコンパイルが通りません。

Gleam のリストは JavaScript の配列ではないので、`List$NonEmpty` で後ろから組み立てて渡します。`Issue$Issue` は値を作る関数、`Issue$Issue$title` はフィールドを読む関数で、どちらもコンパイラが JavaScript 向けに用意します（Gleam 1.13 以降）。

### 落ちた見張りだけを作り直す

> 想定外の応答には対処を書かずに落とし、監視役に新しい状態で始め直してもらう。

処理待ちの件数を返す API を 1 秒ごとに読み、前回との差を表示するプログラムです。1 つの URL を 1 つのプロセスが受け持ちます。`src/watch.gleam` に保存します。

```sh
gleam add gleam_otp gleam_erlang gleam_http gleam_httpc
```

```gleam
import gleam/erlang/process.{type Subject}
import gleam/http/request
import gleam/httpc
import gleam/int
import gleam/io
import gleam/otp/actor
import gleam/otp/static_supervisor as supervisor
import gleam/otp/supervision

type Message {
  Check
}

type State {
  State(url: String, self: Subject(Message), last: Int)
}

fn check(state: State, _message: Message) -> actor.Next(State, Message) {
  let assert Ok(req) = request.to(state.url)
  let assert Ok(res) = httpc.send(req)
  let assert Ok(waiting) = int.parse(res.body)        // 数字でなければここで落ちる
  let diff = int.to_string(waiting - state.last)
  io.println(state.url <> ": " <> res.body <> " 件（前回との差 " <> diff <> "）")
  process.send_after(state.self, 1000, Check)         // 1 秒後の自分に送る
  actor.continue(State(..state, last: waiting))
}
```

```gleam
fn watcher(url: String) {
  use <- supervision.worker                           // 起動の手順を渡しておく
  actor.new_with_initialiser(1000, fn(self) {
    process.send(self, Check)
    Ok(actor.initialised(State(url:, self:, last: 0)))
  })
  |> actor.on_message(check)
  |> actor.start
}

pub fn main() {
  let assert Ok(_) =
    supervisor.new(supervisor.OneForOne)              // 落ちた 1 つだけを作り直す
    |> supervisor.add(watcher("http://localhost:4000/mail"))
    |> supervisor.add(watcher("http://localhost:4000/pdf"))
    |> supervisor.start
  process.sleep_forever()
}
```

試すには、`/pdf` が 2 回目だけ数字の代わりに `maintenance` と返すサーバーを `server.mjs` に保存し、`node server.mjs` で起動しておきます。

```javascript
import { createServer } from "node:http";

const count = {};
createServer((req, res) => {
  const n = (count[req.url] = (count[req.url] ?? 0) + 1);
  const waiting = req.url === "/pdf" ? n * 3 : n;
  res.end(req.url === "/pdf" && n === 2 ? "maintenance" : String(waiting));
}).listen(4000, "127.0.0.1");
```

別の端末で `gleam run -m watch` を動かした出力です（異常終了の報告は省略。行の順は変わることがあります）。

```text
http://localhost:4000/mail: 1 件（前回との差 1）
http://localhost:4000/pdf: 3 件（前回との差 3）
http://localhost:4000/mail: 2 件（前回との差 1）
http://localhost:4000/pdf: 9 件（前回との差 9）
http://localhost:4000/mail: 3 件（前回との差 1）
http://localhost:4000/pdf: 12 件（前回との差 3）
```

`let assert` は、合わない値が来たらそのプロセスを落とします。スーパーバイザー（監視役のプロセス）が `/pdf` の見張りを作り直し、`/mail` の側は止まりません。4 行目の差が 9 なのは、作り直した見張りの `last` が 0 に戻ったからです。落ちても残したい値は、別のアクターやデータベースに置きます。

何度作り直しても落ちるときは、スーパーバイザーごと終わります。初期値は「5 秒間に 2 回まで」で、`supervisor.restart_tolerance` で変えます。入力の間違いのように起きると分かっている失敗は、落とさずに `Result` で返します。

## ライブラリと組み合わせる

### Lustre 5 で画面の状態を型にする

> 画面を「状態から HTML を作る関数」と「出来事で状態を変える関数」の 2 つで書く。

```sh
gleam add lustre
```

```gleam
// src/booking.gleam
import gleam/int
import gleam/string
import lustre
import lustre/attribute.{disabled, value}
import lustre/element.{type Element, text}
import lustre/element/html
import lustre/event

pub type Model {
  Editing(name: String, seats: Int)
  Booked(message: String)
}

pub type Message {
  UserTypedName(String)
  UserClickedAdd(Int)
  UserClickedBook
}

pub fn update(model: Model, message: Message) -> Model {
  case model, message {
    Editing(..), UserTypedName(name) -> Editing(..model, name:)
    Editing(seats:, ..), UserClickedAdd(n) ->
      Editing(..model, seats: int.max(1, seats + n))
    Editing(name:, seats:), UserClickedBook ->
      Booked(name <> " さん、" <> int.to_string(seats) <> " 席")
    Booked(_), _ -> model
  }
}
```

```gleam
pub fn view(model: Model) -> Element(Message) {
  case model {
    Editing(name:, seats:) ->
      html.div([], [
        html.input([value(name), event.on_input(UserTypedName)]),
        html.button([event.on_click(UserClickedAdd(-1))], [text("−")]),
        text(int.to_string(seats) <> " 席"),
        html.button([event.on_click(UserClickedAdd(1))], [text("+")]),
        html.button(
          [disabled(string.trim(name) == ""), event.on_click(UserClickedBook)],
          [text("予約")],
        ),
      ])
    Booked(message) -> html.p([], [text("予約しました: " <> message)])
  }
}

pub fn main() {
  let app = lustre.simple(fn(_) { Editing("", 1) }, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
// Ann と入力 → + → 予約 で「予約しました: Ann さん、2 席」
```

`gleam build --target javascript` で変換し、次の HTML をプロジェクトの直下に置いて、任意の HTTP サーバーから開きます（`app` はプロジェクト名）。

```html
<div id="app"></div>
<script type="module">
  import { main } from "./build/dev/javascript/app/booking.mjs";
  main();
</script>
```

テンプレートの構文はなく、HTML のタグが「属性のリストと子のリストを取る関数」になっています。Lustre を使わなければ、要素を探して書き換える DOM の関数を 1 つずつ `@external` でつなぐことになります。

状態を `Editing` と `Booked` に分けたので、「予約済みなのに席数を変える」という場合も `update` に書くよう、コンパイラに求められます。`view` はただの関数なので、Erlang ターゲットでも動きます。`element.to_string(booking.view(Editing("Ann", 2)))` は、サーバーで返す HTML の文字列になります。

### Wisp 2 で JSON の API を作る

> URL の振り分けをパターンで、入力の検査とエラー処理を `use` の列で書く。

```sh
gleam add wisp mist gleam_http gleam_json gleam_erlang
```

```gleam
// src/shop.gleam
import gleam/dynamic/decode.{type DecodeError}
import gleam/erlang/process
import gleam/http.{Get, Post}
import gleam/json.{type Json}
import gleam/string
import mist
import wisp.{type Request, type Response}
import wisp/wisp_mist

type Order {
  Order(item: String, count: Int)
}

fn order_decoder() -> decode.Decoder(Order) {
  use item <- decode.field("item", decode.string)
  use count <- decode.optional_field("count", 1, decode.int)   // なければ 1
  decode.success(Order(item:, count:))
}

fn handle(req: Request) -> Response {
  use <- wisp.log_request(req)
  use <- wisp.rescue_crashes                 // この下が落ちたら 500 を返す
  case req.method, wisp.path_segments(req) {
    Get, ["items", id] -> reply(200, [#("id", json.string(id))])
    Post, ["orders"] -> create(req)
    _, ["orders"] -> wisp.method_not_allowed([Post])
    _, _ -> wisp.not_found()
  }
}
```

```gleam
fn create(req: Request) -> Response {
  use body <- wisp.require_json(req)         // JSON でなければ、ここで断る
  case decode.run(body, order_decoder()) {
    Ok(Order(item:, count:)) ->
      reply(201, [#("item", json.string(item)), #("count", json.int(count))])
    Error(errors) -> reply(422, [#("errors", json.array(errors, describe))])
  }
}

fn describe(error: DecodeError) -> Json {
  let path = string.join(error.path, ".")
  json.string(path <> ": " <> error.expected <> " が必要（" <> error.found <> "）")
}

fn reply(status: Int, fields: List(#(String, Json))) -> Response {
  json.object(fields) |> json.to_string |> wisp.json_response(status)
}

pub fn main() {
  wisp.configure_logger()
  let assert Ok(_) =
    wisp_mist.handler(handle, wisp.random_string(64))   // 本番では固定の秘密鍵を渡す
    |> mist.new
    |> mist.port(8000)
    |> mist.start
  process.sleep_forever()
}
```

```sh
J='Content-Type: application/json'
curl localhost:8000/items/42                             # {"id":"42"}
curl localhost:8000/orders -H "$J" -d '{"item":"本"}'    # {"item":"本","count":1}
curl localhost:8000/orders -H "$J" -d '{"count":"3"}'
# {"errors":["item: Field が必要（Nothing）","count: Int が必要（String）"]}
curl localhost:8000/orders -d '{"item":"本"}'            # Unsupported media type
```

Mist は通信を受け持つ HTTP サーバー、Wisp はその上で要求を読んで応答を作る道具です。素の Mist だと、本文を読み切る処理や 415 の応答を自分で書きます。Wisp に「ミドルウェア」という専用の仕組みはなく、続きの処理を関数として受け取る関数を、`use` で上から並べます。

JSON は、キーの名前と型を書いたデコーダーを通して初めて `Order` になります。デコーダーの `use` は途中で抜けないので、`{"count":"3"}` では 2 つの間違いが一度に返ります。`result.try` の `use` が最初の失敗で抜けるのとは違い、どう動くかは `<-` の右の関数が決めています。
