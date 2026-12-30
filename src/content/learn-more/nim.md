---
can:
  - { text: HTML や CSS まで中に入った、置くだけで動く実行ファイルを作れる, see: サイトごと 1 つの実行ファイルに詰める }
  - { text: 同じ検査のコードを、ネイティブのコマンドとブラウザの両方で動かせる, see: 1 つの検査をコマンドとブラウザで使う }
  - { text: 単位の取り違えや、色コードの書き間違いを、実行前に見つけられる, see: 文字列の中身をコンパイル中に検査する }
  - { text: 言語にない目印を自分で作り、プロシージャにキャッシュを付けられる, see: プロシージャを書き換えるマクロ }
  - { text: Python で遅い計算だけを差し替え、呼ぶ側はそのまま使える, see: nimpy で Python の遅い関数を置き換える }
checked: Nim 2.4.4 で実行。Mummy 0.4.8、nimpy（2026-12-14 時点の master）、Python 3.13、Chrome 159
---

## この言語ならではの書き方

### 単位を付けた数値と distinct

> 秒とミリ秒の取り違えを、動かす前にコンパイルエラーで止める。

```nim
import std/strutils

type Ms = distinct int                      # 中身は int でも、int とは混ざらない型

proc `'ms`(n: string): Ms = Ms(parseInt(n))
proc `'sec`(n: string): Ms = Ms(int(parseFloat(n) * 1000))
proc `+`(a, b: Ms): Ms {.borrow.}           # int の + をそのまま借りる
proc `<`(a, b: Ms): bool {.borrow.}
proc `$`(t: Ms): string = $t.int & " ms"

proc connect(host: string, timeout: Ms) =
  echo host, ": ", timeout, " まで待つ"

connect("db1", 1.5'sec + 200'ms)            # db1: 1700 ms まで待つ
echo 900'ms < 1'sec                         # true
# connect("db1", 30)                        # Error: type mismatch
```

`'` で始まる名前のプロシージャを作ると、数値の後ろに付ける接尾辞になります。`1.5'sec` は `'sec` に文字列の `"1.5"` を渡す呼び出しです。

`distinct` の型は、元の型の演算子を何も引き継ぎません。`{.borrow.}` で許したものだけが使えるので、上のままでは `2'sec * 3` も `2'sec == 2000'ms` も `type mismatch` になります。`Ms` の大きさは `int` と同じで、包んだ分のメモリは増えません。関数の中だけで使う計算なら `int` で足り、モジュールの外へ出る引数で効きます。

### enum を添字と集合にする

> 役割と権限の対応表を、抜けがあればコンパイルできない形で書く。

```nim
type
  Role = enum guest, editor, admin
  Perm = enum
    canRead = "read", canWrite = "write", canDelete = "delete", canInvite = "invite"

const roles: array[Role, set[Perm]] = [
  guest: {canRead},
  editor: {canRead, canWrite},
  admin: {canRead .. canInvite}]

for role, perms in roles: echo role, " ", perms
# guest {read}
# editor {read, write}
# admin {read, write, delete, invite}

let need = {canRead, canDelete}
echo need <= roles[editor], " ", need - roles[editor]   # false {delete}
echo sizeof(set[Perm]), " ", cast[uint8](roles[editor]) # 1 3
```

配列の添字には、整数の代わりに enum を使えます。`Role` に値を足して表を直し忘れると、`array[0..2, …]` と `array[Role, …]` の型が合わないというエラーになります。

`{…}` は組み込みの集合で、値 1 つを 1 ビットで持ちます。`<=` は「すべて含まれるか」、`-` は差です。最後の行のように 4 種類なら 1 バイトに収まり、そのまま C のフラグとして渡せます。文字の範囲を表す `{'a'..'z', '-'}` も、同じ仕組みの `set[char]` です。

ビットを並べる作りなので、`set[int]` は `set is too large` というエラーになります。ポート番号の一覧や文字列の集合には `std/sets` の `HashSet` を使います。

### 分岐ごとに項目が違う object

> 支払い方法ごとに違う項目を 1 つの型にまとめ、処理の漏れをなくす。

Nim 2.4 で入った書き方です。`case` の後ろに何も書かずに分岐を並べると、分岐の名前で値を作れます。

```nim
type
  Payment = object
    id: int                                # 共通の項目
    case
    of Card: last4: string
    of Bank: bank, name: string
    of Cash: discard

proc label(p: Payment): string =
  case p
  of Card(digits): "カード ****" & digits  # 項目を取り出して名前を付ける
  of Bank(bank, _): bank & " への振込"
  of Cash: "現金"

let payments = [Card(id: 1, last4: "4242"), Cash(id: 2),
                Bank(id: 3, bank: "みなと銀行", name: "ヤマダ")]
for p in payments: echo p.id, " ", p.label
# 1 カード ****4242
# 2 現金
# 3 みなと銀行 への振込
```

`of Cash` の行を消すと `not all cases are covered; missing: {Cash}`、`payments[1].last4` と直接読むと `field 'last4' can only be accessed in a pattern matching …` で、どちらもコンパイルが止まります。

2.2 以前のコードは、種類を表す enum と項目を自分で用意しています。こちらは直接読めてしまい、間違いは実行するまで分かりません。

```nim
type
  Kind = enum card, cash
  Payment = object
    case kind: Kind
    of card: last4: string
    of cash: discard

let p = Payment(kind: cash)
echo p.last4
# Error: unhandled exception: field 'last4' is not accessible for type 'Payment'
# using 'kind = cash' [FieldDefect]
```

あとから種類を足すのが別のモジュールなら、分岐を閉じ込めるこの形ではなく、継承と `method` を使います。

### 引数を計算せずに受け取る template

> 切ってあるデバッグ出力の引数を計算させず、費用をゼロにする。

```nim
const verbose {.booldefine.} = false       # nim c -d:verbose で true になる

template debug(msg: untyped) =
  when verbose: echo "debug: ", msg

proc dump(rows: seq[int]): string =
  echo "（全行を文字列にする）"
  $rows

debug dump(@[1, 2, 3])                     # 何も表示されない。dump も動かない

template withFile(path: string, f, body: untyped) =
  block:
    let f = open(path, fmWrite)            # 渡された名前で変数を作る
    try: body
    finally: f.close()

withFile("out.txt", report):
  report.writeLine "1 行目"
echo readFile("out.txt")                   # 1 行目
```

`untyped` の引数は、値になる前のコードのまま渡り、`msg` と書いた場所に貼り付けられます。`when` はコンパイル時の `if` なので、`verbose` が `false` なら `dump(…)` の呼び出しごと消えます。`-d:verbose` を付けて実行すると、`（全行を文字列にする）` と `debug: @[1, 2, 3]` が出ます。

貼り付けなので、引数を 2 か所に書くと 2 回動きます。

```nim
template double(x: untyped): untyped = x + x

proc next(): int =
  echo "next"
  21

echo double(next())
# next
# next
# 42
```

`let v = x` と一度受けてから使えば 1 回になります。template の中の `v` は、呼び出し側に同じ名前があってもぶつかりません。呼ぶたびに値が 1 つ決まればよいだけなら、`proc` にします。

## 一歩進んだ記法

### 文字列の中身をコンパイル中に検査する

> 色コードの書き間違いや、SQL ファイルの不足をビルドの時点で見つける。

```nim
import std/strutils

type Rgb = tuple[r, g, b: int]

proc parseRgb(s: string): Rgb =
  if s.len != 7 or s[0] != '#':
    raise newException(ValueError, "#rrggbb の形で書きます: " & s)
  (parseHexInt(s[1..2]), parseHexInt(s[3..4]), parseHexInt(s[5..6]))

template rgb(s: static string): Rgb =
  const color = parseRgb(s)                # const なので、コンパイル中に計算が終わる
  color

echo rgb"#ff8800"                          # (r: 255, g: 136, b: 0)
echo parseRgb("#0080ff").b                 # 255（実行中にも同じ関数を使える）
# echo rgb"#ff88"
# Error: unhandled exception: #rrggbb の形で書きます: #ff88 [ValueError]
```

`parseRgb` は普通のプロシージャです。`const` に入れるとコンパイラの中で実行され、そこで出た例外がコンパイルエラーになります。`static string` は「コンパイル時に決まる文字列だけ」という意味で、`readLine` の結果を渡すと型が合いません。`rgb"…"` のように名前の直後に文字列を書くと、かっこなしの呼び出しになります。データベース用ライブラリの `sql"SELECT …"` もこの形です。

ファイルも読めます。`staticRead` は中身を文字列として実行ファイルに埋め込み、`static` はコンパイル中だけ動きます。

```nim
import std/strutils

const schema = staticRead("schema.sql")    # このソースと同じフォルダーから読む
static: doAssert "CREATE TABLE users" in schema, "users の表がありません"
```

ここで使えるのは Nim で書かれた処理だけで、C の関数は呼べません。

### プロシージャを書き換えるマクロ

> `{.cached.}` と付けるだけで、同じ引数の結果を使い回すようにする。

```nim
import std/[macros, tables]

macro cached(fn: untyped): untyped =
  fn.params.expectLen 2                    # 戻り値の型と、引数が 1 つ
  let retType = fn.params[0]
  let (arg, argType) = (fn.params[1][0], fn.params[1][1])  # 最初の引数の名前と型
  let body = fn.body
  let memo = genSym(nskVar, "memo")        # ほかと重ならない変数名
  fn.body = quote do:
    if `arg` in `memo`: return `memo`[`arg`]
    result = `body`
    `memo`[`arg`] = result
  result = quote do:
    var `memo`: Table[`argType`, `retType`]
    `fn`

proc price(code: string): int {.cached.} =
  echo "問い合わせ: ", code
  code.len * 100

echo price("A-10") + price("A-10") + price("B-2")
# 問い合わせ: A-10
# 問い合わせ: B-2
# 1100
```

`{.cached.}` を付けた定義は、丸ごと構文木としてマクロに渡ります。マクロは本体を差し替え、前に表の宣言を足して返します。`quote do` の中のバッククォートは、手元の構文木を差し込む印です。マクロの最後に `echo result.repr` と書くと、できあがったコードをコンパイル中に確かめられます（`memo` の後ろの番号は環境で変わります）。

```nim
var memo_553648171: Table[string, int]
proc price(code: string): int =
  if code in memo_553648171:
    return memo_553648171[code]
  result =
    echo "問い合わせ: ", code
    code.len * 100
  memo_553648171[code] = result
```

本体を `result =` の右に置くため、`return code.len * 100` で終わるプロシージャに付けると `has no type` のエラーになります。`expectLen` は、引数が 2 つある定義に付けられたときにコンパイルを止める行です。これがないと 1 つ目の引数だけで結果を使い回し、間違った値を返します。どの番号に何が入っているかは、`dumpTree:` の下にコードを書いてコンパイルすると表示されます。引数の型や名前を調べる必要がなければ、`template` で足ります。

### 例外と副作用をコンパイラに見張らせる

> 「例外を外へ出さない」「ここから DB を触らない」を、検査される約束にする。

```nim
import std/strutils

proc loadPort(path: string): int =         # 何も書かなければ、中身から推論される
  parseInt(readFile(path).strip)

proc portOr(path: string, fallback: int): int {.raises: [].} =
  try: loadPort(path)
  except IOError, ValueError: fallback

writeFile("port.txt", "http\n")
echo portOr("port.txt", 8080), " ", portOr("none.txt", 8080)   # 8080 8080
```

`{.raises: [].}` は、例外が 1 つも外へ出ないことをコンパイラに確かめさせます。`except` から `ValueError` を消すと、次のエラーで止まります。

```text
Error: loadPort(path) can raise an unlisted exception: ValueError
```

Java の検査例外と違い、途中のプロシージャに `throws` を書き足す必要はありません。約束を守りたい入り口にだけ付けます。ファイルの先頭に `{.push raises: [].}` と書けば、そのモジュール全体に付きます。

同じ仕組みで、自分で決めた印も追いかけられます。

```nim
import std/strutils

type DbAccess = object of RootEffect

proc query(sql: string): seq[string] {.tags: [DbAccess].} = @["Ann", "Bob"]
proc listUsers(): seq[string] = query("SELECT name FROM users")

proc render(names: seq[string]): string {.forbids: [DbAccess].} = names.join(" / ")
echo render(listUsers())                   # Ann / Bob

# proc page(): string {.forbids: [DbAccess].} = listUsers().join(" / ")
# Error: listUsers() has an illegal effect: DbAccess
```

`listUsers` には何も書いていませんが、中で `query` を呼んでいるので `DbAccess` を引き継いでいます。

## 小さな実装例

### サイトごと 1 つの実行ファイルに詰める

> HTML や CSS をビルド中に読み込み、ファイルを 1 つ置くだけで動くサーバーにする。

`site` フォルダーの中身をすべて抱え込み、8080 番で配信するプログラムです。`packsite.nim` として、`site` の隣に保存します。

```nim
import std/[asyncdispatch, asynchttpserver, mimetypes, os, strutils, tables]

const
  root = currentSourcePath().parentDir / "site"
  files = block:                           # このブロックはコンパイル中に動く
    let mimes = newMimetypes()
    var found: Table[string, tuple[mime, body: string]]
    for path in walkDirRec(root, relative = true):
      let mime = mimes.getMimetype(path.splitFile.ext)
      found["/" & path.replace('\\', '/')] = (mime, staticRead(root / path))
    found

static:                                    # nim c の出力に表示される
  for path, file in files: echo "同梱: ", path, " ", file.body.len, " バイト"

proc handle(req: Request) {.async.} =
  let path = if req.url.path == "/": "/index.html" else: req.url.path
  if path in files:
    let (mime, body) = files[path]
    let headers = newHttpHeaders({"Content-Type": mime & "; charset=utf-8"})
    await req.respond(Http200, body, headers)
  else:
    await req.respond(Http404, "Not Found")

echo "http://localhost:8080"
waitFor newAsyncHttpServer().serve(Port(8080), handle, "127.0.0.1")
```

`site` に 2 つのファイルを置いて試した結果です。

```sh
nim c -d:release --hints:off packsite.nim
ls -l packsite        # 430144 バイト
cp packsite /tmp/ && cd /tmp && ./packsite
```

```text
同梱: /css/main.css 20 バイト
同梱: /index.html 83 バイト
http://localhost:8080
```

「同梱」の行は、実行したときではなくコンパイル中に出ます。フォルダーをたどる `walkDirRec` も、拡張子から種類を引く `getMimetype` も、実行中に使うものと同じ標準ライブラリです。できあがった表が実行ファイルに入るので、`site` のない場所へコピーしても動きます。

ファイルを直したら、もう一度コンパイルが要ります。開発中によく書き換えるものは、`when defined(release)` で分けて実行時に読みます。

### 1 つの検査をコマンドとブラウザで使う

> 入力の規則を 1 か所に書き、CI のコマンドと入力フォームの両方に使う。

パッケージ名の規則を調べるプログラムです。C 経由でコンパイルすると標準入力を読むコマンドに、JavaScript に変換すると入力欄を見張るスクリプトになります。`pkgname.nim` として保存します。

```nim
import std/strutils

func problems(name: string): seq[string] =
  if name.len notin 2..30: result.add "2〜30 文字にします"
  if not name.allCharsInSet({'a'..'z', '0'..'9', '-'}):
    result.add "使えるのは a-z、0-9、- です"
  if name.startsWith("-") or name.endsWith("-"):
    result.add "- で始めたり終えたりできません"

when defined(js):
  import std/dom
  let input = document.getElementById("name")
  let output = document.getElementById("problems")
  input.addEventListener("input", proc (event: Event) =
    output.textContent = cstring(problems($input.value).join("\n")))
else:
  var failed = false
  for name in stdin.lines:
    let found = problems(name)
    if found.len > 0:
      failed = true
      echo name, ": ", found.join(" / ")
  quit(if failed: 1 else: 0)
```

```html
<!doctype html>
<meta charset="utf-8">
<input id="name" placeholder="パッケージ名">
<pre id="problems"></pre>
<script src="pkgname.js"></script>
```

```sh
nim c --hints:off pkgname.nim               # コマンド pkgname
nim js -d:release --hints:off pkgname.nim   # pkgname.js
printf 'my-app\nMyApp\n-x-\n' | ./pkgname; echo $?
```

```text
MyApp: 使えるのは a-z、0-9、- です
-x-: - で始めたり終えたりできません
1
```

ページを開いて `MyApp` と打つと、同じ文が入力欄の下に出ます。`when` で選ばれなかった側はコンパイルされないので、`std/dom` がコマンドに、`stdin` がブラウザ用のコードに入ることはありません。

Nim の `string` は、JavaScript に変換しても UTF-8 のバイト列のままです。`"あ".len` はどちらでも 3 で、規則の結果がずれません。その代わり、ブラウザの文字列は `cstring` という別の型になり、受け取るときは `$`、渡すときは `cstring(…)` で変換します。

## ライブラリと組み合わせる

### Mummy で複数スレッドの API を作る

> `await` を書かずに、待ち時間のある処理を並べてさばくサーバーを作る。

```sh
nimble install mummy
```

```nim
import std/[json, locks, tables]
import mummy, mummy/routers

var lock: Lock
var notes {.guard: lock.}: Table[string, string]   # lock を取らないと触れない
initLock lock

template locked(body: untyped) =
  {.cast(gcsafe).}:                                # 共有しても安全だと、書き手が保証する
    withLock lock: body

proc reply(request: Request, status: int, body: JsonNode) =
  request.respond(status, @[("Content-Type", "application/json")], $body)

proc show(request: Request) {.gcsafe.} =
  let id = request.pathParams["id"]
  var title = ""
  locked: title = notes.getOrDefault(id)
  if title == "": request.reply(404, %*{"error": "見つかりません"})
  else: request.reply(200, %*{"id": id, "title": title})

proc create(request: Request) {.gcsafe.} =
  let title = parseJson(request.body)["title"].getStr
  var id = ""
  locked:
    id = $(notes.len + 1)
    notes[id] = title
  request.reply(201, %*{"id": id})

var router: Router
router.get("/notes/@id", show)
router.post("/notes", create)
newServer(router, workerThreads = 8).serve(Port(8080))
```

```sh
curl localhost:8080/notes -d '{"title":"買い物"}'   # {"id":"1"}
curl localhost:8080/notes/1                         # {"id":"1","title":"買い物"}
curl localhost:8080/notes/9                         # {"error":"見つかりません"}
```

標準の `asynchttpserver` は 1 本のスレッドで動き、待つ処理をすべて `await` で書きます。普通の `sleep 300` を中で呼び、同時に 4 件送ると、全部返るまで 1.2 秒かかりました。Mummy はリクエストごとにワーカーのスレッドで動かすので、同じ `sleep 300` でも 0.3 秒です。終わるまで戻らないデータベースのライブラリも、そのまま呼べます。ただし接続はスレッドの間で共有せず、接続プールなどで 1 本ずつ借ります。

代わりに、グローバル変数はスレッドの間で取り合いになります。Nim はこれをコンパイル時に見張ります。ロックを取らずに `notes` に触ると `unguarded access: notes`、`{.cast(gcsafe).}` を外すと `not GC-safe as it accesses 'notes'` というエラーです。後者を黙らせる `cast` は、必ずロックと組にして 1 か所に置きます。

### nimpy で Python の遅い関数を置き換える

> 文字を 1 つずつ比べるような遅いループを、`import` できる Nim の関数にする。

```sh
nimble install nimpy
```

打ち間違いに近い名前を探す関数です。`closest.nim` として保存します。

```nim
import nimpy

func distance(a, b: string): int =         # a を b に直すのに要る、文字の変更の回数
  var row = newSeq[int](b.len + 1)
  for j in 0 .. b.len: row[j] = j
  for i in 1 .. a.len:
    var diagonal = row[0]
    row[0] = i
    for j in 1 .. b.len:
      let above = row[j]
      let cost = if a[i - 1] == b[j - 1]: 0 else: 1
      row[j] = min([above + 1, row[j - 1] + 1, diagonal + cost])
      diagonal = above
  row[b.len]

proc closest(word: string, names: seq[string], limit: int = 2): seq[string] {.exportpy.} =
  ## limit 回までの変更で word になる名前を返す
  for name in names:
    if distance(word, name) <= limit: result.add name
```

```sh
nim c --app:lib -d:release --out:closest.so closest.nim   # Windows では --out:closest.pyd
```

```python
import closest

names = ["react", "preact", "redis", "rust"]
print(closest.closest("raect", names))           # ['react']
print(closest.closest("raect", names, limit=3))  # ['react', 'preact', 'rust']
closest.closest("raect", [1, 2])
# TypeError: Can't convert python obj of type 'int' to string
```

`{.exportpy.}` を付けたプロシージャが、[Python](/entries/python/) の関数になります。`list` と `seq` の変換、キーワード引数、型が違うときの `TypeError` は、マクロが引数の型から作ります。C で拡張を書くときの `PyArg_ParseTuple` や参照カウントの操作は出てきません。引数の型は省けず、`limit = 2` と書くと `Typeless arguments are not supported` で止まります。

2 万個の名前から探すと、手元では同じ手順を Python で書いた関数より 10 倍以上速く終わりました。`list` は呼ぶたびに `seq` へコピーされるので、一度の呼び出しで多く計算させるほど差が出ます。

Nim の `a[i]` は文字ではなくバイトを指します。日本語の 1 文字は 3 バイトなので、`あ` と `亜` の違いは 1 回ではなく 3 回と数えられます。日本語を扱うなら、`std/unicode` の `toRunes` で文字の並びに直してから比べます。
