---
intro: Nim の基本文法を、手を動かしながら上から順に読めるようにまとめています。各コードはそのまま実行できる完全なプログラムなので、main.nim に貼って nim r main.nim で実行できます。
requires: Nim 2.0 以降（ORC による自動メモリ管理が既定になったバージョン）
playground: https://play.nim-lang.org/
resources:
  - { label: Nim Tutorial（公式）, url: https://nim-lang.org/docs/tut1.html }
  - { label: Nim Manual（言語仕様）, url: https://nim-lang.org/docs/manual.html }
  - { label: 標準ライブラリ一覧, url: https://nim-lang.org/docs/lib.html }
---

### はじめの一歩

`main.nim` を作って実行します。トップレベルに書いた文が上から順に実行されるので、`main` 関数は要りません。

```nim
echo "Hello, World!"
let name = "Nim"
echo "こんにちは、", name, " さん"
```

```sh
nim r main.nim                # コンパイルしてすぐ実行
nim c -d:release main.nim     # 最適化して実行ファイル main を作る
nim c -r --hints:off main.nim # ビルド時のメッセージを省いて実行
```

Nim はいったん C のコードに変換し、C コンパイラでネイティブの実行ファイルを作ります。ブロックは Python と同じくインデント（スペース 2 個が慣習）で表し、タブは使えません。

### 変数と基本の型

`let` は再代入できない変数、`var` は変更できる変数、`const` はコンパイル時に決まる定数です。型は推論されますが、明示もできます。

```nim
let count = 3          # int
var price: float = 1.5 # 型を明示
price += 0.5
let title = "Stacklas" # string
let ok = true          # bool
let initial = 'N'      # char
const maxSize = 100    # コンパイル時定数
let big = 1_000_000    # _ で桁を区切れる

echo count, " ", price, " ", title, " ", ok, " ", initial # 3 2.0 Stacklas true N
echo maxSize, " ", big                                   # 100 1000000
echo 7 div 2, " ", 7 / 2, " ", 7 mod 2                   # 3 3.5 1（/ は常に float）
echo count.float / 2, " ", int(3.9)                      # 1.5 3（型変換）
echo $count & "個"                                       # 3個（$ で文字列に変換）

var zero: int       # 初期化しないと既定値（0、""、false など）が入る
echo zero, " ", typeof(price)                            # 0 float
```

Nim の識別子は、先頭以外の大文字・小文字とアンダースコアを区別しません。`maxSize` と `max_size` は同じ名前として扱われます。

### 文字列

文字列の連結は `&`、追加は `add` です。`strformat` の `fmt` や `&` を使うと、`{}` に式を埋め込めます。

```nim
import std/[strformat, strutils, unicode]

let lang = "nim"
echo lang.toUpperAscii, " は ", lang.len, " 文字"   # NIM は 3 文字
echo fmt"{lang} は {lang.len} 文字"                # nim は 3 文字
echo &"{3.14159:.2f}|{42:>5}|{7:03}"               # 3.14|   42|007

echo "a,b,c".split(",")                 # @["a", "b", "c"]
echo ["x", "y", "z"].join("-")          # x-y-z
echo "hello".contains("ell"), " ", "  hi  ".strip  # true hi
echo "hello".replace("l", "L"), " ", "nim"[0..1]   # heLLo ni
echo parseInt("42") + 1, " ", "abc".startsWith("ab") # 43 true

var s = "Hello"
s.add ", World"        # 末尾に追加（var の文字列だけ変更できる）
echo s                 # Hello, World

let jp = "日本語"
echo jp.len, " ", jp.runeLen  # 9 3（len はバイト数、runeLen は文字数）
echo r"C:\path\to"            # r"..." はエスケープなしの生文字列
```

`lang.toUpperAscii` は `toUpperAscii(lang)` と同じ意味です。Nim では第 1 引数を前に出してメソッドのように呼べます（メソッド呼び出し構文）。

### 条件分岐とループ

`if` / `elif` / `else`、`case`、`for`、`while` を使います。`if` と `case` は式としても使えます。

```nim
let score = 72
if score >= 80:
  echo "A"
elif score >= 60:
  echo "B"   # B
else:
  echo "C"

let label = if score >= 60: "合格" else: "不合格"
echo label   # 合格

for i in 0 ..< 3:          # 0, 1, 2（..< は終わりを含まない）
  stdout.write i, " "
echo ""
for i in countdown(3, 1):  # 3, 2, 1
  stdout.write i, " "
echo ""

for i, fruit in ["apple", "banana"]: # インデックスと要素
  echo i, ":", fruit

var n = 0
while n < 10:
  n += 3
echo n  # 12

let day = 6
case day                 # すべての値を網羅しないとコンパイルエラー
of 0, 6: echo "週末"     # 週末
of 1..5: echo "平日"
else: echo "不明"

block search:            # 名前付きブロックから抜け出す
  for x in [3, 8, 5]:
    if x > 5:
      echo "見つかった: ", x  # 見つかった: 8
      break search
```

### プロシージャ

関数は `proc` で定義します。戻り値は暗黙の変数 `result` に入れるか、最後の式の値で返します。呼び出し元の変数を書き換える引数には `var` を付けます。

```nim
import std/sugar

proc add(a, b: int): int =
  a + b                    # 最後の式が戻り値

proc greet(name: string, greeting = "こんにちは"): string = # 既定値
  result = greeting & "、" & name

proc divmod(a, b: int): (int, int) = # タプルで複数の値を返す
  (a div b, a mod b)

proc twice(x: var int) =   # var 引数で呼び出し元を書き換える
  x *= 2

func square(x: int): int = x * x  # func は副作用のないプロシージャ

let (q, r) = divmod(17, 5)
echo add(1, 2), " ", q, " ", r, " ", 4.square  # 3 3 2 16
echo greet("Alice"), " / ", "Bob".greet("やあ") # こんにちは、Alice / やあ、Bob

var v = 5
twice(v)
echo v  # 10

proc makeCounter(): proc (): int =
  var count = 0
  result = proc (): int =  # クロージャ
    inc count
    count

let next = makeCounter()
discard next()             # 戻り値を使わないときは discard が必要
echo next()                # 2

let shout = (s: string) => s & "!"  # sugar の => で無名関数
echo shout("nim")                   # nim!
```

戻り値を捨てるときは `discard` を明示します。うっかり結果を無視するミスを防ぐための仕組みです。

### seq・配列・テーブル

可変長の配列は `seq[T]`（`@[...]` で作る）、固定長は `array` です。キーと値の組は `std/tables` の `Table` を使います。

```nim
import std/[algorithm, sequtils, sets, tables]

var nums = @[3, 1, 2]  # seq[int]
nums.add 5
nums.sort()
echo nums, " ", nums.len, " ", nums[1..2], " ", nums[^1] # @[1, 2, 3, 5] 4 @[2, 3] 5

let fixed = [7, 8, 9]  # array[3, int]（長さは型の一部）
echo fixed, " ", nums.contains(3), " ", nums.find(5)    # [7, 8, 9] true 3

echo nums.mapIt(it * 2), " ", nums.filterIt(it mod 2 == 1) # @[2, 4, 6, 10] @[1, 3, 5]
echo toSeq(1..5).foldl(a + b)                             # 15

var ages = {"Ann": 20, "Bob": 30}.toTable
ages["Cid"] = 40
ages.del("Bob")
echo ages.getOrDefault("Dan", -1), " ", "Ann" in ages   # -1 true
for name, age in ages:   # Table の順序は不定（挿入順が必要なら OrderedTable）
  echo name, "=", age

let counts = "hello".toCountTable  # 出現回数を数える表
echo counts['l']                   # 2

let tags = toHashSet(["nim", "c", "nim"]) # 集合
echo tags.len, " ", "c" in tags           # 2 true
```

`seq` や `string` は値として扱われ、代入するとコピーされます（実際には不要なコピーはコンパイラが省きます）。

### オブジェクトと型

`object` で構造体を定義します。`ref object` にすると参照型になり、複数の変数から同じオブジェクトを指せます。実行時に処理を切り替えたいときは `method` を使います。

```nim
import std/[math, strformat]

type
  Color = enum red, green, blue

  Tool = object
    name: string
    stars: int

  Shape = ref object of RootObj  # 継承できる参照型
  Rect = ref object of Shape
    w, h: float
  Circle = ref object of Shape
    r: float

proc popular(t: Tool): bool = t.stars >= 10_000
proc star(t: var Tool, n: int) = t.stars += n

method area(s: Shape): float {.base.} = 0.0  # 動的ディスパッチ
method area(s: Rect): float = s.w * s.h
method area(s: Circle): float = PI * s.r * s.r

var hugo = Tool(name: "hugo")  # 名前付きで初期化
hugo.star(80_000)
var copy = hugo                # object は値なのでコピーされる
copy.stars = 0
echo hugo.name, " ", hugo.stars, " ", hugo.popular, " ", copy.stars # hugo 80000 true 0

let shapes: seq[Shape] = @[Rect(w: 3, h: 4), Circle(r: 1)]
for s in shapes:
  echo fmt"{s.area:.2f}"       # 12.00 / 3.14

let c = green
echo c, " ", ord(c), " ", c.succ  # green 1 blue

let point = (x: 1, y: 2)          # 名前付きタプル
echo point.x + point.y            # 3

type Meter = distinct float       # 中身は float でも別の型として扱う
let d = Meter(3.5)
echo float(d)                     # 3.5
```

`ref` のオブジェクトは自動メモリ管理（Nim 2 の既定は ORC）で解放されます。手動で `free` する必要はありません。

### エラー処理

失敗は例外で知らせ、`try` / `except` / `finally` で受け止めます。値が無いかもしれないだけなら `std/options` の `Option[T]` を使います。

```nim
import std/[options, strutils]

type ConfigError = object of CatchableError  # 独自の例外型

proc parsePort(text: string): int =
  result = parseInt(text)  # 数値でなければ ValueError
  if result <= 0 or result >= 65536:
    raise newException(ValueError, "範囲外のポート番号: " & text)

try:
  discard parsePort("http")
except ValueError as e:
  echo "エラー: ", e.msg       # エラー: invalid integer: http

try:
  raise newException(ConfigError, "PORT がありません")
except ConfigError as e:
  echo e.msg                   # PORT がありません
finally:
  echo "後片付け"               # 後片付け

proc findUser(id: int): Option[string] =
  if id == 1: some("Alice") else: none(string)

echo findUser(2).get("ゲスト")  # ゲスト
if (let u = findUser(1); u.isSome):
  echo "見つかった: ", u.get   # 見つかった: Alice

proc work() =
  echo "開く"
  defer: echo "閉じる"          # プロシージャを抜けるときに実行
  echo "処理中"
work()                          # 開く → 処理中 → 閉じる
```

### ジェネリクス・テンプレート・マクロ

`[T]` でジェネリクスを書けます。`template` はコードをその場に展開する仕組みで、`macro` を使うと構文木を操作してコードを生成できます。

```nim
import std/macros

proc maxOf[T](a, b: T): T =
  if a > b: a else: b

type Stack[T] = object
  items: seq[T]

proc push[T](s: var Stack[T], v: T) = s.items.add v
proc pop[T](s: var Stack[T]): T = s.items.pop()

template measure(name: string, body: untyped) = # ブロックを受け取るテンプレート
  echo name, " 開始"
  body
  echo name, " 終了"

macro show(e: untyped): untyped =               # 式とその値を表示するマクロ
  let text = e.toStrLit
  result = quote do:
    echo `text`, " = ", `e`

echo maxOf(3, 7), " ", maxOf("go", "rust")  # 7 rust

var s: Stack[string]
s.push "a"
s.push "b"
echo s.pop()       # b

measure "集計":
  echo 1 + 2       # 集計 開始 → 3 → 集計 終了

show(6 * 7)        # 6 * 7 = 42

const table = block:     # コンパイル時に計算した表
  var t: array[5, int]
  for i in 0 ..< 5: t[i] = i * i
  t
echo table               # [0, 1, 4, 9, 16]
```

ふつうのプロシージャもコンパイル時に実行できるので、`const` の初期化に使えます。

### イテレーター

`iterator` で `for` から使える独自の繰り返しを定義できます。値は `yield` で 1 つずつ返します。

```nim
iterator evens(n: int): int =
  var i = 0
  while i <= n:
    yield i
    i += 2

iterator pairsOf[T](s: openArray[T]): (T, T) = # 隣り合う 2 要素の組
  for i in 0 ..< s.len - 1:
    yield (s[i], s[i + 1])

for x in evens(6):
  stdout.write x, " "   # 0 2 4 6
echo ""

for (a, b) in pairsOf([1, 4, 9, 16]):
  echo b - a            # 3 / 5 / 7
```

`openArray[T]` は配列と `seq` のどちらも受け取れる引数の型です。

### モジュールと nimble

1 ファイルが 1 モジュールです。外に公開する名前には `*` を付けます。パッケージ管理には公式の nimble を使います。

```nim
# greet.nim
proc hello*(name: string): string = # * を付けると外から使える
  "こんにちは、" & name

proc secret(): string = "非公開"     # * がないのでこのモジュール専用
```

```nim
# main.nim
import greet

echo hello("Alice")  # こんにちは、Alice
```

```sh
nimble init myapp     # 質問に答えてプロジェクトを作る（myapp.nimble と src/）
nimble install jester # パッケージをインストール
nimble build          # ビルド
nimble test           # tests/ のテストを実行
```

### C・JavaScript との連携

Nim は C・C++・JavaScript のコードを出力できます。C の関数は `importc` で宣言するだけで呼び出せます。

```nim
when defined(js):  # コンパイル先によって処理を切り替える
  echo "JavaScript で実行中"
else:
  proc strlen(s: cstring): csize_t {.importc, header: "<string.h>".}
  proc abs(x: cint): cint {.importc, header: "<stdlib.h>".}

  echo strlen("hello"), " ", abs(-42)  # 5 42
  echo "ネイティブで実行中"             # ネイティブで実行中
```

```sh
nim c -r main.nim      # C 経由でネイティブの実行ファイルに
nim cpp -r main.nim    # C++ 経由（C++ のライブラリを使うとき）
nim js -d:nodejs -r main.nim  # JavaScript に変換して Node.js で実行
```

### よく使う標準ライブラリ

```nim
import std/[json, os, strutils, times]

writeFile("note.txt", "1 行目\n2 行目\n")  # ファイルに丸ごと書く
for line in lines("note.txt"):            # 1 行ずつ読む
  echo "[", line, "]"                     # [1 行目] / [2 行目]
echo readFile("note.txt").countLines      # 3（末尾の改行の後ろも 1 行と数える）
removeFile("note.txt")
echo fileExists("note.txt")               # false

let j = parseJson("""{"name": "Ann", "age": 20, "tags": ["nim"]}""")
echo j["name"].getStr, " ", j["age"].getInt, " ", j["tags"][0].getStr # Ann 20 nim
let user = %*{"name": "Bob", "langs": ["nim", "c"]}  # Nim の値から JSON を作る
echo $user                                # {"name":"Bob","langs":["nim","c"]}

type User = object
  name: string
  age: int
let u = to(parseJson("""{"name": "Cid", "age": 25}"""), User) # JSON → object
echo u.name, " ", u.age                   # Cid 25

echo now().year >= 2026                    # true
echo paramCount()                          # 0（コマンドライン引数の数）
echo getEnv("NO_SUCH_VAR", "未設定")        # 未設定
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を表示するプロシージャ `topWords(text: string, n: int)` を書いてみましょう。大文字・小文字は区別せず、回数が同じときは単語の辞書順に並べます。

<details>
<summary>解答例</summary>

```nim
import std/[algorithm, strutils, tables]

proc topWords(text: string, n: int): seq[(string, int)] =
  var counts = initCountTable[string]()
  for word in text.toLowerAscii.split({' ', '.', ',', '!', '?'}):
    if word.len > 0:
      counts.inc word

  for word, count in counts:
    result.add (word, count)
  result.sort do (a, b: (string, int)) -> int:
    result = cmp(b[1], a[1])  # 回数の多い順
    if result == 0:
      result = cmp(a[0], b[0]) # 同数なら辞書順
  result.setLen min(n, result.len)

for (word, count) in topWords("The cat and the hat. The END and the start", 3):
  echo word, " ", count
# the 4
# and 2
# cat 1
```

</details>
