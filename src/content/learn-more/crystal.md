---
can:
  - { text: いくつものサイトを同時に見張り、状態を JSON で返すサーバーを標準ライブラリだけで作れる, see: 複数のサイトを見張って JSON で返す }
  - { text: 形の違う JSON が混ざったデータを型に振り分け、おかしい行を場所つきで知らせられる, see: 種類の混ざったイベントを日別に集計する }
  - { text: 秘密の項目に目印を付け忘れたら止まる、自分用のコンパイルエラーを作れる, see: 項目の目印を読むマクロ }
  - { text: C のコードを 1 行も書かずに、C のライブラリの関数を呼べる, see: C のライブラリを直接呼ぶ }
  - { text: テンプレートの項目名の間違いまで実行前に見つかる Web アプリを作れる, see: Kemal でページと API を作る }
checked: Crystal 1.22.3 と 1.21.0（Linux）で実行。PostgreSQL への接続（crystal-pg 0.32.0、PostgreSQL 16）は 1.21.0 だけ。Kemal 1.15.0、crystal-db 0.15.0、crystal-sqlite3 0.24.0
---

## この言語ならではの書き方

### 実行時の型の組で選ばれるオーバーロード

> 「どの画面に、どのイベントが来たか」の組み合わせごとに、処理を別のメソッドに書く。

```crystal
record Click, x : Int32
record Key, name : String
record Resize, width : Int32

class Editor; end

class Preview; end

def handle(target : Editor, event : Key)
  "エディター: #{event.name} を入力"
end

def handle(target : Preview, event : Click)
  "プレビュー: #{event.x} の位置のリンクを開く"
end

def handle(target, event : Resize)           # 型を書かない引数は何でも受け取る
  "#{target.class}: 幅 #{event.width}"
end

def handle(target, event)
  "#{target.class}: #{event.class} は無視"
end

events = [Key.new("a"), Click.new(10), Resize.new(800)]   # Array(Click | Key | Resize)
[Editor.new, Preview.new].each do |pane|
  events.each { |event| puts handle(pane, event) }
end
# エディター: a を入力
# Editor: Click は無視
# Editor: 幅 800
# Preview: Key は無視
# プレビュー: 10 の位置のリンクを開く
# Preview: 幅 800
```

`pane` も `event` も複数の型の候補を持つ値ですが、`handle` はその時の中身で選ばれます。Java や C++ のオーバーロードは変数の型だけを見てコンパイル時に決まるので、同じことをするには、型を調べる分岐か Visitor パターンが要ります。

候補の型はコンパイル時に分かっているため、受け手のない組み合わせも実行前に見つかります。最後の「何でも受け取る」`handle` を消すと、`expected argument #1 to 'handle' to be Editor, not (Editor | Preview)` というエラーになります。逆に、この受け皿を残しておくと、型を足したときの書き忘れは「無視」に流れて気づけません。

### @ の変数の nil を絞り込む

> `if` で確かめたのに `for Nil` と言われるエラーの、理由と直し方。

```crystal
class Session
  property user : String?
  getter id : String { puts "作る"; "s-#{user}" }   # 初めて読むときに 1 度だけ動く

  def initialize(@user = nil)
  end

  def label
    if user = @user                    # ローカル変数に移すと、中では String になる
      "#{user.upcase} さん"
    else
      "ゲスト"
    end
  end

  def initial
    @user.try(&.[0, 1]) || "?"         # 1 行で済ませるとき
  end
end

ann = Session.new("ann")
puts ann.label, ann.initial, Session.new.label   # ANN さん / a / ゲスト
puts ann.id, ann.id                              # 作る / s-ann / s-ann
```

`if @user` と書いて中で `@user.upcase` を呼ぶと、次のエラーになります。

```text
Error: undefined method 'upcase' for Nil (compile-time type is (String | Nil))
```

インスタンス変数は、確かめてから使うまでの間に、ほかのメソッドや Fiber が `nil` に戻すかもしれません。コンパイラはその可能性を捨てないので、誰にも書き換えられないローカル変数に移します。`if ann.user` のようなメソッド呼び出しも、2 回目に同じ値が返る保証がないので同じ扱いです。

あとから計算して入れる項目なら、`getter id : String { … }` とブロックを付けます。内側では `nil` から始まりますが、外からは `String` に見え、確かめる `if` が要りません。

### シンボルで渡せる enum と case in

> `color(:review)` と短く書けて、つづりの間違いも分岐の漏れもコンパイル時に止まる。

```crystal
enum Status
  Draft
  Review
  Published
end

def color(status : Status)
  case status
  in .draft?     then "gray"
  in .review?    then "yellow"
  in .published? then "green"
  end
end

puts color(:review), color(Status::Draft)        # yellow / gray
puts Status.parse("published").published?        # true（文字列から作る）
p Status.parse?("deleted")                       # nil

@[Flags]
enum Perm
  Read
  Write
  Delete
end
mine = Perm::Read | Perm::Write
puts mine, mine.delete?, mine.value              # Read | Write / false / 3
```

引数の型が enum と分かっている場所では、シンボルを書くとその値に変わります。`color(:reviewed)` は `Did you mean :review?` というエラーです。変わるのはその場に書いたシンボルだけで、`s = :review` と変数に入れてから渡すと `to be Status, not Symbol` で止まります。

`draft?` のような確認用のメソッドは、値の名前から自動で作られます。`case … in` は `when` と違い、すべての場合を書かないとコンパイルできません。`Published` の行を消すと、足りない値の名前がエラーに出ます。`else` に落としたい分岐があるときは `when` を使います。

### with と yield で作る小さな記法

> ブロックの中だけで使える命令を用意して、表や設定を宣言のように書く。

```crystal
class Table
  def self.build(&) : String
    String.build do |io|
      table = new(io)
      with table yield                 # ブロックの中の呼び出しを、まず table に送る
    end
  end

  def initialize(@io : IO)
  end

  def head(*names)
    row(*names)
    @io << "|" << " --- |" * names.size << "\n"
  end

  def row(*cells)
    @io << "| " << cells.join(" | ") << " |\n"
  end
end

tools = {"vite" => 8.4, "kemal" => 1.15}
text = Table.build do
  head "名前", "版"
  tools.each { |name, version| row name, version }
end
puts text
# | 名前 | 版 |
# | --- | --- |
# | vite | 8.4 |
# | kemal | 1.15 |
```

`with table yield` は、ブロックの中でレシーバーなしに書いた `head` や `row` を `table` のメソッドとして呼びます。外の変数 `tools` はそのまま見えます。Ruby の `instance_eval` に似ていますが、`self` は変わらず、使える命令はコンパイル時に型ごと決まるので、`raw "x"` のような知らない命令は実行前にエラーになります。

`yield` の位置には、ブロックの中身がそのまま展開されます。ブロックがオブジェクトにならないので、呼ぶたびのメモリの割り当ては起きません。あとで呼ぶために取っておくブロックは、`&block : String ->` と型を書いて受け取ります。

## 一歩進んだ記法

### 項目の目印を読むマクロ

> 秘密の項目をログで伏せ、目印の付け忘れはコンパイルエラーにする。

```crystal
annotation Secret
end

module SafeInspect
  def inspect(io : IO) : Nil
    io << {{ @type.name.stringify }} << "("
    {% for ivar, i in @type.instance_vars %}
      {% if !ivar.annotation(Secret) && ivar.name =~ /key|token|password/ %}
        {% raise "#{@type}: @#{ivar.name} に @[Secret] を付けてください" %}
      {% end %}
      io << {{ i > 0 ? ", " : "" }} << "{{ ivar.name }}: "
      {% if ivar.annotation(Secret) %}
        io << "***"
      {% else %}
        @{{ ivar.name }}.inspect(io)
      {% end %}
    {% end %}
    io << ")"
  end
end

class Config
  include SafeInspect

  @[Secret]
  getter api_key : String

  def initialize(@port : Int32, @api_key)
  end
end

p Config.new(3000, "sk-live-123")   # Config(api_key: ***, port: 3000)
```

`annotation` で作った目印は、付けただけでは何も起きません。マクロが `ivar.annotation(…)` で読んで初めて意味を持ちます。`@type.instance_vars` は、`include` した側の項目の一覧です。`{% for %}` はコンパイル中に回り、項目の数だけ `io << …` が並んだメソッドになります。

`{% raise %}` は、コンパイルエラーを自分で出す命令です。`@[Secret]` を消すと次のように止まります。

```text
Error: Config: @api_key に @[Secret] を付けてください
```

`JSON::Serializable` と `@[JSON::Field(key: "apiKey")]` も同じ仕組みです。`instance_vars` はメソッドの中でしか使えません。クラスの本体を読んでいる途中では、まだ項目が出そろっていないためです。

### 重い計算を別のスレッドに移す

> 計算が終わるまで、タイマーや HTTP の応答まで止まるのを防ぐ。

`Fiber::ExecutionContext` は Crystal 1.21 以降で標準の機能です。

```crystal
def checksum(size : Int32) : UInt64          # 途中で待つところのない計算
  (1..size).reduce(7_u64) { |sum, i| (sum &* 31) ^ i }
end

ticks = 0
spawn do
  loop do
    sleep 10.milliseconds
    ticks += 1                               # 10 ミリ秒ごとに動くはずの Fiber
  end
end
done = Channel(UInt64).new

spawn { done.send checksum(500_000_000) }
done.receive
puts "spawn の間に #{ticks} 回"

ticks = 0
workers = Fiber::ExecutionContext::Parallel.new("workers", 4)
workers.spawn { done.send checksum(500_000_000) }
done.receive
puts "workers の間に #{ticks} 回"
```

`crystal run --release` で実行した例です。回数は計算機の速さで変わります。

```text
spawn の間に 0 回
workers の間に 43 回
```

`spawn` した Fiber は、通信や `sleep`、`Channel` で待つときにだけ、ほかの Fiber へ順番を譲ります。既定では全員が 1 本のスレッドに乗っているので、待たない計算が始まると、終わるまで誰も動けません。`Parallel` は別のスレッドの組を作り、そこで `spawn` した Fiber を最大 4 本まで同時に走らせます。

`Channel` は、別の組の Fiber との間でも安全に使えます。`ticks` のような普通の変数は守られないので、両方の組から書き換えません。待ち時間がほとんどの通信なら、ただの `spawn` のままで足ります。

### C のライブラリを直接呼ぶ

> ヘッダーの宣言を Crystal で書き写すだけで、C の関数とコールバックを使う。

SQLite の C API を呼ぶ例です。SQLite の開発用パッケージ（Ubuntu では `libsqlite3-dev`）が要ります。

```crystal
@[Link("sqlite3")]
lib LibSqlite
  type Db = Void*
  alias Row = Void*, Int32, UInt8**, UInt8** -> Int32
  fun open = sqlite3_open(path : UInt8*, db : Db*) : Int32
  fun exec = sqlite3_exec(db : Db, sql : UInt8*, row : Row,
                          data : Void*, err : UInt8**) : Int32
  fun close = sqlite3_close(db : Db) : Int32
end

LibSqlite.open(":memory:", out db)           # out で受け取る変数を、その場で作る

rows = [] of Array(String)
on_row = LibSqlite::Row.new do |data, count, values, _names|
  found = Box(Array(Array(String))).unbox(data)
  found << Array.new(count) { |i| String.new(values[i]) }
  0
end

sql = "SELECT 'vite', 8 UNION SELECT 'kemal', 1"
p LibSqlite.exec(db, sql, on_row, Box.box(rows), out _)     # 0
p rows                                       # [["kemal", "1"], ["vite", "8"]]

LibSqlite.exec(db, "SELECT * FROM none", nil, nil, out message)
puts String.new(message)                     # no such table: none
LibSqlite.close(db)
```

`lib` の中に C の関数を宣言し、`fun` の左に Crystal での名前、右に C の名前を書きます。`String` は `UInt8*`（C の `char *`）へ自動で変わり、戻りは `String.new(…)` で写し取ります。

C に渡すブロックは、外の変数を使えません。ブロックの中で `rows` に直接足すと、コンパイルは通り、`exec` を呼んだところで落ちます。

```text
Unhandled exception: passing a closure to C is not allowed (Exception)
```

C の関数ポインターには、変数を覚えておく場所がないからです。代わりに `Box.box` でポインターに包み、C の API が用意している `data` の引数で運びます。宣言が C の定義と合っているかをコンパイラは確かめないので、型を間違えると実行中に落ちます。使う分だけをクラスで包み、`lib` を外から直接呼ばせない形にします。

## 小さな実装例

### 複数のサイトを見張って JSON で返す

> 見張りと Web サーバーを 1 つのプロセスで並べて動かし、実行ファイル 1 つで置く。

引数の URL を 5 秒ごとに調べ、変化があれば表示し、最新の状態を 8080 番で返すプログラムです。`watch.cr` として保存します。

```crystal
require "http/client"
require "http/server"
require "json"

record Result, url : String, up : Bool, detail : String do
  include JSON::Serializable
end

def check(url : String) : Result
  uri = URI.parse(url)
  response = HTTP::Client.new(uri) do |client|
    client.connect_timeout = client.read_timeout = 3.seconds
    client.get(uri.request_target)
  end
  Result.new(url, response.success?, response.status_code.to_s)
rescue ex
  Result.new(url, false, ex.message || ex.class.name)
end

latest = {} of String => Result
ARGV.each do |url|
  spawn do                                   # URL ごとに 1 本の Fiber
    loop do
      result = check(url)
      puts "#{url} #{result.detail}" if latest[url]?.try(&.detail) != result.detail
      latest[url] = result
      sleep 5.seconds
    end
  end
end

server = HTTP::Server.new do |context|
  context.response.content_type = "application/json"
  latest.values.to_json(context.response)
end
server.bind_tcp 8080
server.listen
```

正常なサーバー、途中で 503 を返し始めるサーバー、何も動いていないポートを渡した結果です。

```sh
crystal build --release watch.cr
./watch http://127.0.0.1:9001/ http://127.0.0.1:9002/ http://127.0.0.1:9003/
```

```text
http://127.0.0.1:9003/ Error connecting to '127.0.0.1:9003': Connection refused
http://127.0.0.1:9001/ 200
http://127.0.0.1:9002/ 200
http://127.0.0.1:9002/ 503
```

別の端末から `curl localhost:8080` とした結果です（1 行の出力を折り返しています）。

```json
[{"url":"http://127.0.0.1:9003/","up":false,
  "detail":"Error connecting to '127.0.0.1:9003': Connection refused"},
 {"url":"http://127.0.0.1:9001/","up":true,"detail":"200"},
 {"url":"http://127.0.0.1:9002/","up":false,"detail":"503"}]
```

`check` は、つないで、送って、待つ、という順にそのまま書いてあります。待っている間は裏でほかの Fiber に切り替わるので、`await` もコールバックも要らず、応答の遅いサイトがあっても残りの見張りと Web サーバーは止まりません。

`latest` は、見張りの Fiber とサーバーの両方から触っています。既定の Fiber は 1 本のスレッドの上で動き、切り替わるのは待つところだけなので、ロックなしで済みます。`Fiber::ExecutionContext.default.resize(4)` のように並列度を上げるなら、`Mutex` か `Channel` を通す形に直します。

### 種類の混ざったイベントを日別に集計する

> `type` で中身が変わる JSON を、項目の型まで確かめながら読み分ける。

1 行に 1 件の JSON から、注文と返金を足し引きして日ごとの売上を出すプログラムです。`sales.cr` として保存します。

```crystal
require "json"

abstract struct Event
  include JSON::Serializable
  use_json_discriminator "type", {order: Order, refund: Refund}

  getter at : Time
  getter yen : Int32
  abstract def change : Int32
end

struct Order < Event
  def change : Int32
    yen
  end
end

struct Refund < Event
  getter reason : String?                    # なくてもよい項目

  def change : Int32
    -yen
  end
end

sales = Hash(String, Int32).new(0)
STDIN.each_line.with_index(1) do |line, number|
  event = Event.from_json(line)              # type を見て Order か Refund になる
  sales[event.at.to_s("%Y-%m-%d")] += event.change
rescue ex : JSON::ParseException
  STDERR.puts "#{number} 行目: #{ex.message}"
end
sales.each { |day, yen| puts "#{day} #{yen.format} 円" }
```

```json
{"type":"order","at":"2026-04-01T09:10:00+09:00","yen":1200}
{"type":"order","at":"2026-04-01T11:00:00+09:00","yen":"980"}
{"type":"order","at":"2026-04-02T13:30:00+09:00","yen":5400}
{"type":"refund","at":"2026-04-02T15:00:00+09:00","yen":1200,"reason":"破損"}
{"type":"cancel","at":"2026-04-02T16:00:00+09:00","yen":300}
```

```sh
crystal run sales.cr < events.jsonl
```

```text
2 行目: Expected Int but was String at line 1, column 61
  parsing Order#yen at line 1, column 50
5 行目: Unknown 'type' discriminator value: "cancel"
  parsing Event at line 1, column 1
2026-04-01 1,200 円
2026-04-02 4,200 円
```

読み取りの処理は、`getter` に書いた型からコンパイル時に作られます。`yen` が文字列の行は 0 円として足されずに、どの項目の何文字目かまで付いたエラーになります。`String?` と書いた項目だけが省略できます。

`change` は `abstract` なので、`Event` の種類を足して実装を忘れるとコンパイルできません。形が決まっていない JSON を一部だけ読むなら、型を作らず `JSON.parse` で足ります。

## ライブラリと組み合わせる

### Kemal でページと API を作る

> URL ごとの処理と HTML のテンプレートを、丸ごとコンパイルして型を確かめる。

`shard.yml` の `dependencies` に `kemal`（`github: kemalcr/kemal`）を書き、`shards install` で入れます。Kemal 1.15 の例です。

```crystal
# src/notes.cr
require "html"
require "kemal"

record Note, id : Int32, title : String
notes = [Note.new(1, "買い物")]

get "/" do
  render "src/views/index.ecr"
end

post "/notes" do |env|
  notes << Note.new(notes.size + 1, env.params.body["title"])
  env.redirect "/"
end

get "/api/notes/:id" do |env|
  env.response.content_type = "application/json"
  note = notes.find { |n| n.id == env.params.url["id"].to_i? }
  halt env, status_code: 404, response: %({"error":"見つかりません"}) unless note
  {id: note.id, title: note.title}.to_json
end

Kemal.run
```

```erb
<!doctype html>
<form method="post" action="/notes"><input name="title"><button>追加</button></form>
<ul>
<% notes.each do |note| -%>
  <li><%= note.id %>: <%= HTML.escape(note.title) %></li>
<% end -%>
</ul>
```

この HTML は `src/views/index.ecr` に置きます。`crystal run src/notes.cr` で 3000 番に立ち上がります。

```sh
curl localhost:3000/api/notes/1     # {"id":1,"title":"買い物"}
curl localhost:3000/api/notes/9     # {"error":"見つかりません"}
curl localhost:3000/notes -d 'title=<b>掃除</b>' && curl -s localhost:3000/ | grep '2:'
#   <li>2: &lt;b&gt;掃除&lt;/b&gt;</li>
```

標準の `HTTP::Server` に渡すブロックは 1 つで、`request.method` と `request.path` の見分けも、フォームの本文を読むのも自分で書きます。Kemal では `get "/api/notes/:id"` の並びがそれに代わります。

`.ecr` は実行時に読むファイルではなく、`render` のマクロがコンパイル中に Crystal のコードへ直します。そのため `notes` をそのまま参照でき、`note.titel` と打ち間違えると `undefined method 'titel' for Note` で、`.ecr` の行番号を指して止まります。実行ファイルと一緒にテンプレートを配る必要もありません。

`<%= %>` は、値を HTML としてそのまま出します。Rails の `<%= %>` のような自動のエスケープはないので、外から来た文字列は必ず `HTML.escape` に通します。

### crystal-db で行を構造体として読む

> SQL はそのまま書き、結果の列を型の付いた値として受け取る。

`shard.yml` の `dependencies` に `sqlite3`（`github: crystal-lang/crystal-sqlite3`）を書いて `shards install` します。[SQLite](/entries/sqlite/) の開発用パッケージも要ります。

```crystal
require "sqlite3"

struct Tool
  include DB::Serializable
  getter name : String
  getter stars : Int32
  getter license : String?                   # NULL になりうる列
end

DB.open "sqlite3:./tools.db" do |db|
  db.exec "CREATE TABLE IF NOT EXISTS tools (name TEXT UNIQUE, stars INT, license TEXT)"
  db.transaction do |tx|                     # 途中で例外が出ると、すべて取り消される
    insert = "INSERT OR REPLACE INTO tools VALUES (?, ?, ?)"
    tx.connection.exec insert, "kemal", 3700, "MIT"
    tx.connection.exec insert, "lucky", 2700, nil
  end

  tools = db.query_all "SELECT * FROM tools WHERE stars > ? ORDER BY name", 1000, as: Tool
  tools.each { |tool| puts "#{tool.name} #{tool.license.try(&.downcase) || "不明"}" }
  # kemal mit
  # lucky 不明

  p db.query_one("SELECT max(stars), count(*) FROM tools", as: {Int32, Int32})
  # {3700, 2}
  p db.query_one?("SELECT stars FROM tools WHERE name = ?", "amber", as: Int32)  # nil
end
```

`as:` を使わない素の書き方では、列を 1 つずつ、並びの順に型を付けて読みます。

```crystal
require "sqlite3"

DB.open "sqlite3:./tools.db" do |db|
  db.query "SELECT name, stars FROM tools ORDER BY name" do |rs|
    rs.each { puts "#{rs.read(String)}: #{rs.read(Int32)}" }   # kemal: 3700 / lucky: 2700
  end
end
```

`DB::Serializable` は、項目名と同じ名前の列を探して読む処理をコンパイル時に作ります。`license` を `String?` にしたので、`nil` を考えずに `tool.license.downcase` と書くとコンパイルエラーになります。

確かめるのは Crystal の中だけで、SQL の文字列と表の形は実行するまで分かりません。NULL のある列を `String` で受けると `returned a Nil but a String was expected`、`SELECT name` だけで `Tool` を作ろうとすると `Missing column stars` という例外（`DB::MappingException`）になります。

使っているのは crystal-db の共通の形なので、`require "pg"` に替えて [PostgreSQL](/entries/postgresql/) につないでも、`query_all … as:` の部分は変わりません。値を入れる場所の印は、`?` から `$1` に変わります。
