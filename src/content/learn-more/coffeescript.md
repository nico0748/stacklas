---
can:
  - { text: かっこと閉じタグのない、HTML や設定のための自分用の記法を作れる, see: インデントで HTML を書く小さな記法 }
  - { text: 手順書や設計メモを、そのまま実行できるプログラムにできる, see: 文章の中にコードを書く .litcoffee }
  - { text: 変換や検査の作業を、同梱の cake だけで名前付きのコマンドにできる, see: Cakefile で作業をコマンドにする }
  - { text: React の画面を、for と if を JSX の中にそのまま置いて書ける, see: Vite と React 19 で画面を書く }
  - { text: 残っている .coffee を、読んで直せる JavaScript に移せる, see: decaffeinate で JS に移す }
checked: CoffeeScript 2.7.1 と Node.js 22.24 で実行。Vite 8.4、React 19.3（Chromium で操作）、decaffeinate 8.1.4、TypeScript 6.0
---

## この言語ならではの書き方

### かっこを省いた呼び出しの読み方

> 空白 1 つで意味が変わる行を、どんな JavaScript になるかを想像しながら読む。

```coffeescript
double = (n) -> n * 2
add = (a, b) -> a + b

console.log add 1, double 3      # 7   add(1, double(3))
console.log add double(1), 3     # 5   add(double(1), 3)
console.log (1 + 2) * 3          # 9   console.log((1 + 2) * 3)
console.log(1 + 2) * 3           # 3   console.log(1 + 2) * 3
console.log double -1            # -2  double(-1)
console.log double - 1           # NaN double から 1 を引く

words = ["tea", "coffee", "cocoa"]
  .filter (w) -> w.length > 3
  .map (w) -> w.toUpperCase()
  .join " / "
console.log words                # COFFEE / COCOA
```

かっこのない呼び出しは、行の終わりまでを引数として取り込みます。`add double 1, 3` と書くと `add(double(1, 3))` になるので、途中で引数を区切りたい呼び出しにはかっこを付けます。

名前と `(` の間に空白があると、そのかっこは呼び出しではなく引数の一部です。`-` は「前に空白があり、後ろにない」ときだけ負の数とみなされ、呼び出しになります。

行の頭を `.` で始めると、前の行の呼び出しがそこで閉じてから次のメソッドに続きます。1 行に並べる場合は `.filter((w) -> w.length > 3).map(…)` のようにかっこが要ります。

### ループも値になり、関数から返る

> 書いた覚えのない配列が返ってくる理由を、変換後のコードで確かめる。

```coffeescript
save = (name) -> "saved #{name}"

saveAll = (names) ->
  for name in names
    save name

console.log saveAll ["a", "b"]           # [ 'saved a', 'saved b' ]

queue = ["a", "b", "c"]
taken = while item = queue.shift()       # while も配列になる
  item.toUpperCase()
console.log taken                        # [ 'A', 'B', 'C' ]
```

`npx coffee -p -b` で `saveAll` を変換すると、結果をためる配列が足されています。

```js
saveAll = function(names) {
  var i, len, name, results;
  results = [];
  for (i = 0, len = names.length; i < len; i++) {
    name = names[i];
    results.push(save(name));
  }
  return results;
};
```

関数の最後に置いた式は、`for` でも `if` でも `switch` でも戻り値になります。配列が作られるのは、ループが最後にあるときか、代入などで値を使うときだけです。

何も返さないつもりの関数では、最後の行に `return` とだけ書きます。配列が作られなくなり、戻り値を見て動きを変える相手（React の `useEffect` など）に余計な値が渡ることもなくなります。

### 変数は外側と共有、do で切り離す

> 同じ名前を使っただけで外側の値が変わる事故と、その防ぎ方。

```coffeescript
total = 100
sum = (list) ->
  total = 0                                   # 新しい変数ではなく、外側の total
  total += n for n in list
  total
console.log sum([1, 2]), total                # 3 3

late = for i in [1..3] then -> i
console.log (f() for f in late)               # [ 4, 4, 4 ]
kept = for i in [1..3] then do (i) -> -> i
console.log (f() for f in kept)               # [ 1, 2, 3 ]

next = do ->
  count = 0                                   # 外からは見えない
  -> ++count
next()
console.log next()                            # 2
```

代入は、外側に同じ名前があればそれを書き換え、なければその関数の変数を作ります。JavaScript の `let` のように「ここから別の変数」と宣言する書き方はありません。ファイルの先頭に `total` や `name` を足しただけで、離れた関数の動きが変わることがあります。

ループの変数も 1 つを使い回すので、後で呼ばれる関数はどれも最後の値を見ます。`do (i) -> …` は「引数 `i` に今の `i` を入れた関数を作って、すぐ呼ぶ」書き方です。引数は必ず新しい変数になるため、値が 1 周ごとに分かれます。

### クラスの本体で関数を呼ぶ

> 「項目 qty は数値」のような宣言を 1 行で書ける、クラス用の命令を作る。

```coffeescript
class Model
  @field: (name, convert) ->                    # クラスメソッド
    @fields = [(@fields ? [])..., name]
    Object.defineProperty @::, name,            # @:: は this.prototype
      get: -> @data[name]
      set: (value) -> @data[name] = convert value

  constructor: (values) ->
    @data = {}
    @[name] = values[name] for name in @constructor.fields

class Order extends Model
  @field "item", String                         # 本体の中で呼び出す
  @field "qty", Number
  for unit, size of { dozen: 12, gross: 144 }   # ループでメソッドを増やす
    do (size) => @::["in#{unit}"] = -> @qty / size

order = new Order item: "pen", qty: "36"
console.log order.qty + 1, order.indozen()      # 37 3
order.qty = "7"
console.log order.data                          # { item: 'pen', qty: 7 }
console.log Order.fields, Model.fields          # [ 'item', 'qty' ] undefined
```

`class` の本体は宣言の並びではなく、上から実行されるコードです。その中の `@` はクラス自身なので、`@field "qty", Number` は `Order.field("qty", Number)` という呼び出しになります。Ruby on Rails のモデルに書く `has_many` と同じ発想です。

`get qty() {}` という JavaScript の書き方はないので、読み書きに割り込むには上のように `Object.defineProperty` を使います。`@fields` に新しい配列を代入しているのは、継承した配列に `push` すると、親クラスの一覧まで変わるからです。

## 一歩進んだ記法

### 引数を分解しながら @ に入れる

> 設定オブジェクトを受け取るコンストラクタを、代入の行なしで書く。

```coffeescript
class Server
  constructor: ({ @host = "localhost", @port = 80, tls: { @cert } = {}, rest... } = {}) ->
    unknown = Object.keys rest
    throw new Error "知らない設定: #{unknown}" if unknown.length

server = new Server port: 8080, tls: { cert: "a.pem" }
console.log server.host, server.port, server.cert    # localhost 8080 a.pem
try new Server prot: 80 catch e then console.log e.message   # 知らない設定: prot

[section, dirs..., file] = "blog/2026/04/index.md".split "/"
console.log section, dirs, file                      # blog [ '2026', '04' ] index.md

steps = ["lint", "test", "build", "deploy"]
steps[1..2] = ["check"]                              # 2 つを 1 つに置き換える
steps[0...0] = ["install"]                           # 先頭に差し込む
console.log steps             # [ 'install', 'lint', 'check', 'deploy' ]
```

分割代入の受け手に `@port` と書くと、変数を経由せずプロパティに入ります。入れ子の中でも、既定値付きでも使えます。最後の `= {}` は、引数なしで呼ばれたときの備えです。

`...` は並びの途中にも置けます。JavaScript の残余要素は最後にしか置けないので、残りを全部受け取ってから末尾を切り離すコードに変換されます。範囲への代入 `steps[1..2] = …` は `splice` に変わり、元の配列を直接書き換えます。元を残したいときは `[steps[..0]..., "check"]` のように新しい配列を作ります。

既定値が使われるのは `undefined` のときだけです。1.x では `null` のときも使われたので、古いコードを 2.x で動かすと、`null` がそのまま入ることがあります。

### in・of・from で回し分ける

> 配列、オブジェクト、Map やジェネレーターを、それぞれ正しい語で 1 行に集計する。

```coffeescript
stock = new Map [["pen", 3], ["ink", 0], ["cap", 7]]
console.log (name for [name, n] from stock when n > 0)   # [ 'pen', 'cap' ]
console.log (x for x in stock)                           # []（エラーにならない）

tools = [{ name: "vite", tags: ["build", "dev"] }, { name: "swc", tags: ["build"] }]
index = {}
for { name, tags } in tools
  (index[tag] ?= []).push name for tag in tags
console.log ("#{tag}: #{names}" for tag, names of index)   # [ 'build: vite,swc', 'dev: vite' ]

rows = (("#{c}#{n}" for c in "AB") for n in [1..2])
console.log rows                                         # [ [ 'A1', 'B1' ], [ 'A2', 'B2' ] ]
console.log [].concat rows...                            # [ 'A1', 'B1', 'A2', 'B2' ]
```

`in` は `length` と番号で読む配列用、`of` はキーで読むオブジェクト用、`from` は `Map`、`Set`、ジェネレーターなどを順に読むためのものです。JavaScript の `for...of` にあたるのは `from` なので、同じつもりで `of` と書くと、値ではなくキーが返ります。`Map` を `in` で回すと `length` がないため、1 回も回らずに終わります。

内包表記の中の `for` は、1 つごとに配列を 1 段作ります。平らな配列がほしいときは `[].concat rows...` でつなぎます。

`[1..n]` は、`n` が 1 より小さいと逆向きに数えます。

```coffeescript
n = 0
console.log (i for i in [1..n])          # [ 1, 0 ]
console.log (i for i in [1..n] by 1)     # []
```

件数のように 0 がありうる値では、`by 1` を付けて向きを決めるか、`[0...n]` を使います。

### 文章の中にコードを書く .litcoffee

> 決めごとの説明とその実装を 1 つの Markdown に置き、そのまま実行する。

拡張子を `.litcoffee` か `.coffee.md` にすると、ふだんとは逆に、文章が主でコードが例外になります。空行のあとに字下げした部分だけが実行され、残りはコメントとして扱われます。

```md
# バックアップの残し方

毎日とるバックアップのうち、次のどちらかに当てはまるものを残します。

1. 新しいほうから 3 日分
2. 毎月 1 日の分

この決まりを関数にすると、次のとおりです。

    keep = (days) ->
      newest = days.toSorted().slice -3
      (day for day in days when day in newest or day.endsWith "-01")

3 月末からの 6 日分で確かめると、3 月の 2 日分が消えます。

    days = ["03-30", "03-31", "04-01", "04-02", "04-03", "04-04"]
    console.log keep days
```

```sh
npx coffee retention.litcoffee
# [ '04-01', '04-02', '04-03', '04-04' ]
```

GitHub などでは、ふつうの Markdown として読めます。なぜその決まりなのかを文章で残したい計算や、数十行までの手順に向きます。関数を細かく分けて何度も書き換えるコードでは、説明とコードが離れやすいので `.coffee` にします。

字下げの前の空行を忘れると、その行は文章とみなされます。エラーは出ず、何も実行されません。

```sh
printf '集計します。\n    console.log "実行"\n' > a.litcoffee
npx coffee a.litcoffee                 # 何も表示されない
printf '集計します。\n\n    console.log "実行"\n' > a.litcoffee
npx coffee a.litcoffee                 # 実行
```

## 小さな実装例

### インデントで HTML を書く小さな記法

> 閉じタグもテンプレートの専用構文も使わず、if や for を混ぜて HTML を組み立てる。

タグ名を関数として呼ぶと HTML の文字列になる、30 行に満たないライブラリです。`html.coffee` として保存します。

```coffeescript
escape = (s) -> String(s).replace /[&<>"]/g, (c) -> "&##{c.charCodeAt 0};"

export render = (build) ->
  lines = []
  depth = 0

  tag = (name) -> (args...) ->
    body = args.pop() unless typeof args.at(-1) is "object"
    attrs = (" #{key}=\"#{escape value}\"" for own key, value of args[0]).join ""
    pad = "  ".repeat depth
    if typeof body is "function"            # 中身が関数なら、1 段深くして呼ぶ
      lines.push "#{pad}<#{name}#{attrs}>"
      depth++
      body()
      depth--
      lines.push "#{pad}</#{name}>"
    else
      lines.push "#{pad}<#{name}#{attrs}>#{escape body ? ""}</#{name}>"
    return

  build new Proxy {}, get: (_, name) -> tag name
  lines.join "\n"
```

使う側の `page.coffee` です。

```coffeescript
import { render } from "./html.js"

tools = [
  { name: "Vite", url: "https://vite.dev", tags: ["build", "dev"] }
  { name: "R&D 用の試作", tags: [] }
]

console.log render ({ section, h1, ul, li, a, span, small }) ->
  section class: "tools", ->
    h1 "ツール一覧"
    ul ->
      for { name, url, tags } in tools
        li ->
          if url? then a href: url, name else span name
          small tags.join ", " if tags.length
```

```sh
echo '{ "type": "module" }' > package.json
npx coffee -c html.coffee page.coffee && node page.js
```

```html
<section class="tools">
  <h1>ツール一覧</h1>
  <ul>
    <li>
      <a href="https://vite.dev">Vite</a>
      <small>build, dev</small>
    </li>
    <li>
      <span>R&#38;D 用の試作</span>
    </li>
  </ul>
</section>
```

`section class: "tools", ->` は `section({ class: "tools" }, function() { … })` です。呼び出しのかっこ、オブジェクトの波かっこ、`function` がすべて消えるので、JavaScript のコードなのに HTML のような形になります。`Proxy` は、分割代入で求められた名前のタグ関数をその場で作ります。

中身を関数で渡すため、`ul ->` の下には `for` も `if` もふつうに書けます。値は自動でエスケープされるので、`<script>` を含む名前が来てもタグになりません。

### Cakefile で作業をコマンドにする

> 変換と TODO の一覧を、`npx cake build` のような名前付きの作業にまとめる。

`cake` は CoffeeScript に同梱された作業の実行役です。`Cakefile` という名前のファイルに、`src` フォルダーの `.coffee` を調べる作業と変換する作業を書きます。

```coffeescript
fs = require "fs"
CoffeeScript = require "coffeescript"

option "-o", "--out [DIR]", "変換先のフォルダー（既定は dist）"

TODO = ///
  \# \s* (TODO | FIXME)      # 目印
  (?: \( (\w+) \) )?         # 担当者。なくてもよい
  : \s* (.+)                 # 内容
///

sources = -> "src/#{file}" for file in fs.readdirSync "src" when file.endsWith ".coffee"
read = (path) -> fs.readFileSync path, "utf8"

task "todo", "TODO コメントを一覧にする", ->
  for path in sources()
    for line, i in read(path).split "\n" when found = line.match TODO
      [, kind, who = "担当なし", text] = found
      console.log "#{path}:#{i + 1} #{kind}（#{who}）#{text}"

task "build", "src/*.coffee を変換する", ({ out = "dist" }) ->
  fs.mkdirSync out, recursive: yes
  for path in sources()
    target = path.replace(/^src/, out).replace /coffee$/, "js"
    try
      fs.writeFileSync target, CoffeeScript.compile read(path), bare: yes, filename: path
      console.log "#{path} → #{target}"
    catch error
      console.error error.toString()
      process.exitCode = 1

task "all", "一覧と変換を続けて行う", -> invoke name for name in ["todo", "build"]
```

`src/cart.coffee` に目印のコメントが 2 つあり、`src/user.coffee` では文字列を閉じ忘れている状態で実行した結果です。

```sh
npx cake -o out all; echo "終了コード $?"
# src/cart.coffee:1 TODO（sato）送料を足す
# src/cart.coffee:4 FIXME（担当なし）端数の丸め
# src/cart.coffee → out/cart.js
# src/user.coffee:2:3: error: missing "
#   "#{user.name} さん
#   ^
# 終了コード 1
```

`task` と `option` は特別な構文ではなく、`cake` が用意した関数です。引数なしの `npx cake` は、作業の名前と説明を一覧にします。`when found = line.match TODO` は、絞り込みと代入を兼ねています。一致しなければ `null` なので、その行は飛ばされます。

`///` の中では空白が無視されるので、`TODO | FIXME` のように空けて書けます。空白そのものに一致させるときは `\s` と書きます。

変更のあったファイルだけを作り直す仕組みはないので、ファイルが増えたら [GNU Make](/entries/make-gnu/) や Vite などに任せます。

## ライブラリと組み合わせる

### Vite と React 19 で画面を書く

> JSX の中に for と if をそのまま置き、短い変換プラグインで開発サーバーに載せる。

```sh
npm install react react-dom
npm install -D vite coffeescript
```

CoffeeScript は JSX をそのまま残して出力します。続けて Vite に JSX を変換させるプラグインを `vite.config.js` に書きます（Vite 8）。

```js
import CoffeeScript from "coffeescript";
import { defineConfig, transformWithOxc } from "vite";

const coffee = {
  name: "coffee",
  transform(code, id) {
    if (!id.endsWith(".coffee")) return;
    const js = CoffeeScript.compile(code, { bare: true, filename: id });
    return transformWithOxc(js, `${id}.jsx`, { jsx: { runtime: "automatic" } });
  },
};

export default defineConfig({ plugins: [coffee] });
```

`src/App.coffee` です。`index.html` には `<div id="root"></div>` と `<script type="module" src="/src/App.coffee"></script>` を置き、`npx vite` で開きます。

```coffeescript
import { useEffect, useState } from "react"
import { createRoot } from "react-dom/client"

App = ({ names }) ->
  [query, setQuery] = useState ""
  [picked, setPicked] = useState []
  toggle = (name) -> setPicked (prev) ->
    if name in prev then (n for n in prev when n isnt name) else [prev..., name]

  useEffect ->
    document.title = "#{picked.length} 件"
    return
  , [picked]

  <>
    <input value={query} onChange={(e) -> setQuery e.target.value} />
    <ul>
      {for name in names when name.includes query then do (name) ->
        <li key={name}>
          <button onClick={-> toggle name}>
            {if name in picked then "★" else "☆"} {name}
          </button>
        </li>}
    </ul>
    {<p>{picked.length} 件を選択中</p> if picked.length}
  </>

createRoot(document.getElementById "root").render <App names={["vite", "vitest", "eslint"]} />
# "vi" と入力して vite を押す → ★ vite / ☆ vitest / 1 件を選択中
```

JavaScript の JSX では `{}` に式しか書けず、`map` や三項演算子を使います。CoffeeScript の `for` と `if` は式なので、そのまま置けます。`if` の後置で条件に合わないと `undefined` になり、[React](/entries/react/) は何も表示しません。

気をつける行が 2 つあります。`do (name) ->` を消すと、どのボタンも最後の `name` を見るので、vite を押したのに eslint が選ばれます。`useEffect` の `return` を消すと、代入した文字列が戻り値になり、`useEffect must not return anything besides a function` と警告されたうえ、次の更新で `destroy is not a function` のエラーになって画面が消えます。

[Vite](/entries/vite/) の開発サーバーは動きますが、この書き方では保存のたびにページ全体が読み込み直され、入力中の状態は残りません。

### decaffeinate で JS に移す

> 1 回だけ変換して元のファイルを捨てる前提で、人が直せる形の JavaScript を得る。

```sh
npm install -D decaffeinate
```

```coffeescript
# cart.coffee
export class Cart
  constructor: (@items = [], { @rate = 0.1 } = {}) ->

  add: (item) -> @items.push item if item?.price?

  total: ->
    sum = 0
    sum += price * (qty ? 1) for { price, qty } in @items
    Math.round sum * (1 + @rate)
```

```sh
npx decaffeinate --use-cs2 --loose --optional-chaining cart.coffee    # cart.js ができる
```

```js
// cart.coffee
export class Cart {
  constructor(items = [], { rate = 0.1 } = {}) {
    this.items = items;
    this.rate = rate;
  }

  add(item) { if (item?.price != null) { return this.items.push(item); } }

  total() {
    let sum = 0;
    for (var { price, qty } of this.items) { sum += price * (qty != null ? qty : 1); }
    return Math.round(sum * (1 + this.rate));
  }
}
```

出力の先頭には、手で直すとよい点が `DS207: Consider shorter variations of null checks` のような番号付きのコメントで付きます（上では省きました）。ここなら `qty != null ? qty : 1` を `qty ?? 1` に、`add` の要らない `return` を消す、という作業です。`coffee -c` の出力は `ref` や `len` の並ぶ実行用のコードで、手で保守するのには向きません。

`--use-cs2` を付けないと 1.x のコードとして変換されます。`--loose` を付けないと、`length` と番号しか持たない値も回せるように `Array.from(this.items)` が、`null` にも既定値を使う 1.x の動きに合わせて `if (items == null)` が足されます。1.x のころに書かれてテストもないファイルは `--loose` なしで変換し、確かめながら消します。

decaffeinate は 2023 年の 8.1.4 で完成とされ、新しい機能は増えていません。[TypeScript](/entries/typescript/) まで進めるなら、変換したファイルを `.ts` に変え、エラーを順に消します。最初に出るのは、型の宣言がないプロパティです。

```sh
npx tsc --noEmit --strict --target es2022 cart.ts
# cart.ts(4,10): error TS2339: Property 'items' does not exist on type 'Cart'.
# …
```
