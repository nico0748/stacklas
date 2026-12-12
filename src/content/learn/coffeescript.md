---
intro: CoffeeScript の基本文法を、手を動かしながら上から順に読めるようにまとめています。CoffeeScript は JavaScript に変換（トランスパイル）して動かす言語で、インデントでブロックを表し、かっこやセミコロンを省いて短く書けます。新規開発より既存コードの保守で出会うことが多いので、「どんな JavaScript になるか」も意識しながら読んでください。
requires: CoffeeScript 2.7 以降と Node.js（2.x は ES2015 以降の JavaScript を出力する。最新は 2026年10月の 2.7.1）
playground: https://coffeescript.org/#try
resources:
  - { label: CoffeeScript 公式サイト（言語リファレンス）, url: https://coffeescript.org/ }
  - { label: CoffeeScript 2 の変更点（1.x からの移行）, url: https://coffeescript.org/#breaking-changes }
  - { label: CoffeeScript のリポジトリ, url: https://github.com/jashkenas/coffeescript }
  - { label: MDN JavaScript リファレンス（日本語）, url: https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference }
---

### はじめの一歩

npm でコンパイラを入れ、`hello.coffee` を作って実行します。`console.log` は JavaScript と同じで、関数呼び出しのかっこは省略できます。

```coffeescript
console.log "Hello, World!"
name = "CoffeeScript"
console.log "こんにちは、#{name} さん"
```

```sh
npm install --save-dev coffeescript
npx coffee hello.coffee           # 変換してそのまま実行
npx coffee -c hello.coffee        # hello.js を出力
npx coffee -p hello.coffee        # 変換後の JavaScript を表示
npx coffee                        # 対話モード（REPL）
```

`;` は不要で、ブロックは `{ }` の代わりに**インデント**で表します。コメントは `#`、複数行コメントは `###` で囲みます。

### 変数と値

`var` / `let` / `const` は書きません。最初に代入した場所で変数が宣言され、変換後の JavaScript ではスコープの先頭に `var` がまとめて置かれます。

```coffeescript
count = 3
price = 1.5
title = "Stacklas"
ok = yes              # true の別名（on も使える）
ng = no               # false の別名（off も使える）
nothing = null

console.log typeof count, typeof title   # number string
console.log 7 / 2, 7 // 2, 7 %% 3, -7 %% 3   # 3.5 3 1 2
console.log 2 ** 10                       # 1024
console.log ok and not ng                 # true
```

`//` は切り捨ての割り算、`%%` は常に正の値を返す剰余です。比較の `is` は `===`、`isnt` は `!==` に変換されます（`==` と書いても `===` になります）。

```coffeescript
console.log 1 is 1, "1" isnt 1   # true true
console.log "1" == 1              # false（=== に変換される）
```

### 文字列と複数行の文字列

ダブルクォートの中では `#{...}` で式を埋め込めます。シングルクォートでは展開されません。

```coffeescript
lang = "coffee"
console.log "#{lang.toUpperCase()} は #{lang.length} 文字"   # COFFEE は 6 文字
console.log '#{lang} はそのまま'                            # #{lang} はそのまま
console.log "a,b,c".split ","                               # [ 'a', 'b', 'c' ]
console.log lang[0], lang[1..3], lang[-2..]                 # c off ee
```

`"""` で囲むと複数行の文字列（ブロック文字列）になり、共通のインデントは取り除かれます。

```coffeescript
who = "Coffee"
html = """
  <p>
    Hello, #{who}!
  </p>
"""
console.log html
```

文字列も配列も `[開始..終了]`（終了を含む）や `[開始...終了]`（終了を含まない）で切り出せます。

### 条件分岐

`if` / `else` はインデントで書きます。1 行なら `then` を使うか、後ろに置く（後置 if）こともできます。`unless` は `if not` です。

```coffeescript
score = 72
if score >= 80
  console.log "A"
else if score >= 60
  console.log "B"
else
  console.log "C"

result = if score >= 60 then "合格" else "不合格"
console.log result                   # 合格
console.log "要注意" unless score >= 80
console.log 0 < score < 100          # true（比較を連鎖できる）
```

`switch` は `when` で値を並べ、`break` は不要です。`switch` 自体が値を返します。

```coffeescript
dayType = (day) ->
  switch day
    when "Sat", "Sun" then "週末"
    when "Mon"
      "週のはじめ"
    else "平日"

console.log dayType("Sun"), dayType("Mon"), dayType("Wed")   # 週末 週のはじめ 平日
```

### ループと内包表記

配列は `for 要素 in 配列`、オブジェクトは `for キー, 値 of オブジェクト` で回します。`[1..5]` は範囲です。

```coffeescript
for fruit, i in ["apple", "banana"]
  console.log "#{i}: #{fruit}"
# 0: apple
# 1: banana

ages = { alice: 30, bob: 25 }
for name, age of ages
  console.log "#{name} は #{age} 歳"

for n in [1..10] by 3
  console.log n                 # 1, 4, 7, 10 を 1 行ずつ

i = 0
i++ while i < 5
console.log i                   # 5
```

`for` は式なので、結果を配列として受け取れます（**内包表記**）。`when` で絞り込みもできます。

```coffeescript
squares = (n * n for n in [1..5])
console.log squares                       # [ 1, 4, 9, 16, 25 ]
evens = (n for n in [1..10] when n % 2 is 0)
console.log evens                         # [ 2, 4, 6, 8, 10 ]
names = (k for own k of { x: 1, y: 2 })   # own で自分のプロパティだけ
console.log names                         # [ 'x', 'y' ]
```

### 関数

関数は `(引数) -> 本体` で書きます。最後の式が自動で戻り値になり、`return` は早く抜けたいときだけ使います。

```coffeescript
square = (x) -> x * x
greet = (name, greeting = "こんにちは") ->
  "#{greeting}、#{name}さん"

console.log square 5                 # 25
console.log greet "Alice"            # こんにちは、Aliceさん
console.log greet "Bob", "やあ"      # やあ、Bobさん

sum = (nums...) -> nums.reduce ((a, b) -> a + b), 0   # 可変長引数（スプラット）
console.log sum 1, 2, 3, 4           # 10
args = [5, 6]
console.log sum args...              # 11（配列を展開して渡す）

hello = -> "引数なし"
console.log hello()                  # 引数がないときは () が必要
```

`=>`（太い矢印）は、定義した場所の `this` を引き継ぐ関数（JavaScript のアロー関数）になります。イベントハンドラーやコールバックの中で `this` を使うときに使います。

```coffeescript
counter =
  count: 0
  start: ->
    [1, 2, 3].forEach (n) =>
      @count += n          # @ は this.。=> なので counter を指す
    @count

console.log counter.start()   # 6
```

### 配列・オブジェクトと分割代入

オブジェクトはインデントで書くと `{ }` やカンマも省けます。

```coffeescript
user =
  name: "Alice"
  age: 30
  tags: ["admin", "dev"]

{ name, age } = user                  # 分割代入
console.log name, age                 # Alice 30
[first, rest...] = [1, 2, 3, 4]
console.log first, rest               # 1 [ 2, 3, 4 ]

x = 1; y = 2
point = { x, y }                      # 同じ名前のプロパティを短く書く
console.log point                     # { x: 1, y: 2 }
merged = { user..., age: 31 }         # オブジェクトの展開
console.log merged.age                # 31

nums = [3, 1, 4, 1, 5]
console.log nums.map((n) -> n * 10)   # [ 30, 10, 40, 10, 50 ]
console.log (n for n in nums when n > 2).length   # 3
console.log 4 in nums, "age" of user  # true true（in は配列の要素、of はキー）
```

### 存在演算子 ?

`?` は「`null` でも `undefined` でもない」を調べる演算子で、CoffeeScript の便利な機能の 1 つです。

```coffeescript
config = { server: { port: 8080 } }

console.log config.server?.port        # 8080
console.log config.db?.host            # undefined（途中が無くてもエラーにならない）
console.log config.db? , config.server?   # false true

port = config.server.port ? 3000       # null/undefined なら右側
console.log port                       # 8080
timeout = config.timeout ? 30
console.log timeout                    # 30

config.retries ?= 3                    # 未設定のときだけ代入
console.log config.retries             # 3
config.onDone?()                       # 関数があるときだけ呼ぶ
```

### クラス

`class` で定義し、コンストラクタの引数に `@name` と書くと、そのままプロパティに代入されます。`extends` で継承し、`super` で親を呼びます。

```coffeescript
class Animal
  constructor: (@name) ->
  speak: -> "..."
  describe: -> "#{@name}: #{@speak()}"

class Dog extends Animal
  speak: -> "ワン"
  @create: (name) -> new Dog(name)   # @ を付けると静的メソッド

class Puppy extends Dog
  constructor: (name) ->
    super(name)
    @age = 0
  speak: -> super.speak() + "!"

console.log new Animal("ねこ").describe()   # ねこ: ...
console.log Dog.create("ポチ").describe()   # ポチ: ワン
pup = new Puppy("コロ")
console.log pup.describe(), pup.age         # コロ: ワン! 0
console.log pup instanceof Animal           # true
```

CoffeeScript 2 の `class` は JavaScript の `class` に変換されるので、JavaScript のクラスを継承することもできます。

### 例外処理

`try` / `catch` / `finally` は JavaScript と同じ意味で、インデントで書きます。`try` も値を返す式です。

```coffeescript
parseAge = (s) ->
  n = parseInt s, 10
  throw new Error "数値ではありません: #{s}" if isNaN n
  n

try
  console.log parseAge "20"
  console.log parseAge "abc"
catch err
  console.log "エラー: #{err.message}"
finally
  console.log "後片付け"
# 20
# エラー: 数値ではありません: abc
# 後片付け

value = try JSON.parse "{bad" catch then null
console.log value                     # null
```

### 非同期処理（await）

関数の中で `await` を使うと、その関数は自動で `async` 関数になります（`async` と書く必要はありません）。

```coffeescript
sleep = (ms) -> new Promise (resolve) -> setTimeout resolve, ms

fetchUser = (id) ->
  await sleep 10
  { id, name: "user#{id}" }

main = ->
  user = await fetchUser 1
  console.log user.name                          # user1
  users = await Promise.all (fetchUser i for i in [2..3])
  console.log (u.name for u in users)            # [ 'user2', 'user3' ]

main()
```

同じように、関数の中に `yield` があればジェネレーター関数になります。

```coffeescript
countdown = (n) ->
  while n > 0
    yield n--
  return

console.log [countdown(3)...]   # [ 3, 2, 1 ]
```

### モジュール

`import` / `export` は ES モジュールの構文としてそのまま出力されます。Node.js では `require` を使う CommonJS も引き続き使えます。

```coffeescript
# math.coffee
export square = (x) -> x * x
export default class Calc
  add: (a, b) -> a + b
```

```coffeescript
# main.coffee
import Calc, { square } from "./math.js"

console.log square(4), new Calc().add(1, 2)   # 16 3
```

```sh
npx coffee -c -o dist src     # src/*.coffee を dist/*.js に変換
node dist/main.js             # package.json に "type": "module" が必要
```

### JavaScript との付き合い方

CoffeeScript は出力される JavaScript を読めると理解が早まります。`-p` で変換結果を確かめる、ソースマップを出す、どうしても書けない構文はバッククォートで JavaScript を直接埋め込む、といった方法があります。

```sh
npx coffee -p -b -e 'square = (x) -> x * x'   # -b で全体を関数で包まずに出力
npx coffee -c -m src/app.coffee               # ソースマップ（app.js.map）も出す
npx coffee -c -w -o dist src                  # 保存のたびに変換（監視モード）
npx coffee -c -t src/app.coffee               # 出力を Babel でさらに変換（@babel/core が必要）
```

```coffeescript
hi = `function () { return "生の JavaScript" }`
console.log hi()                              # 生の JavaScript
```

CoffeeScript の開発はいまは保守が中心です。新しい JavaScript の構文がすべて書けるわけではない（例: `let` / `const` の使い分けやプライベートフィールド `#x` は書けない）ため、新規開発では TypeScript を選び、既存の CoffeeScript は `decaffeinate` などのツールで JavaScript に移行する例も多くあります。

### よく使う組み込みオブジェクト

CoffeeScript 独自の標準ライブラリはなく、JavaScript（Node.js）の組み込みオブジェクトをそのまま使います。

```coffeescript
console.log Math.max(3, 9, 2), Math.round(3.6)              # 9 4
console.log Object.entries({ a: 1, b: 2 })                  # [ [ 'a', 1 ], [ 'b', 2 ] ]
console.log JSON.stringify { name: "Alice", tags: ["x"] }   # {"name":"Alice","tags":["x"]}
console.log JSON.parse('{"n": 1}').n                        # 1
console.log [3, 1, 2].sort((a, b) -> a - b)                 # [ 1, 2, 3 ]
console.log Array.from({ length: 3 }, (_, i) -> i * 2)      # [ 0, 2, 4 ]
console.log new Set([1, 1, 2]).size                         # 2
console.log "v1.2.30".match(/\d+/g)                         # [ '1', '2', '30' ]

d = new Date "2026-04-01T09:30:00Z"
console.log d.toISOString().slice(0, 10)                    # 2026-04-01
```

正規表現は JavaScript と同じですが、`///` で囲むと空白とコメントを入れられる「ブロック正規表現」になります。

```coffeescript
DATE = ///
  (\d{4}) -   # 年
  (\d{2}) -   # 月
  (\d{2})     # 日
///
[_, y, m, d] = "2026-12-12".match DATE
console.log y, m, d                  # 2026 12 12
```

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を `[単語, 回数]` の配列で返す関数 `topWords(text)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```coffeescript
topWords = (text, n = 3) ->
  counts = {}
  for word in text.toLowerCase().match(/[a-z']+/g) ? []
    counts[word] = (counts[word] ? 0) + 1
  Object.entries(counts)
    .sort ([w1, c1], [w2, c2]) -> c2 - c1 or w1.localeCompare(w2)
    .slice 0, n

console.log topWords "The cat and the hat. The END and the start"
# [ [ 'the', 4 ], [ 'and', 2 ], [ 'cat', 1 ] ]
```

`match` は見つからないと `null` を返すので、`? []` で空配列に置き換えています。並べ替えでは、回数の差が 0（同数）のときに `or` の右側が使われ、単語の辞書順になります。

</details>
