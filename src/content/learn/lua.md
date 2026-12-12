---
intro: Lua の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードはそのまま .lua ファイルに貼って lua コマンドで実行できます。
requires: Lua 5.4 以降（整数型・整数除算 //・<const> 変数を使うため。global 宣言の節だけは 5.5 以降。Neovim や OpenResty が使う LuaJIT は 5.1 互換なので一部の機能が使えない）
resources:
  - { label: Lua 5.5 リファレンスマニュアル（公式）, url: https://www.lua.org/manual/5.5/ }
  - { label: Programming in Lua（初版はオンラインで無料）, url: https://www.lua.org/pil/ }
  - { label: LuaRocks（モジュールのリポジトリ）, url: https://luarocks.org/ }
---

### はじめの一歩

`hello.lua` を作って実行します。`print` は引数をタブ区切りで表示して改行します。

```lua
print("Hello, World!")
local name = "Lua"
print("こんにちは、" .. name .. " さん")   -- .. で文字列を連結
print("a", 1, true)                         -- a	1	true（タブ区切り）
```

```sh
lua hello.lua              # ファイルを実行
lua -e 'print(1 + 2)'      # 1 行だけ実行
lua                        # 対話モード
```

文末の `;` は不要で、ブロックは `do ... end`、`if ... end`、`function ... end` のように `end` で閉じます。`--` から行末までがコメント、`--[[ ... ]]` は複数行のコメントです。

### 変数と型

変数は `local` を付けて宣言します。付けないとグローバル変数になり、どこからでも見えてしまうので、基本は常に `local` です。

```lua
local count = 3          -- number（整数）
local price = 1.5        -- number（浮動小数点数）
local title = "Stacklas" -- string
local ok = true          -- boolean
local nothing = nil      -- 値がない

print(type(count), type(title), type(nothing))   -- number	string	nil
print(math.type(count), math.type(price))        -- integer	float
print(7 / 2, 7 // 2, 7 % 2, 2 ^ 10)              -- 3.5	3	1	1024.0
print(tonumber("42") + 1, tostring(42) .. "!")   -- 43	42!
print("10" + 5)                                  -- 15（数値に変換される）
print(10 == "10")                                -- false（型が違えば等しくない）

local a, b = 1, 2        -- 多重代入
a, b = b, a              -- 入れ替え
print(a, b)              -- 2	1
```

型は `nil`・`boolean`・`number`・`string`・`table`・`function`・`thread`・`userdata` の 8 種類だけです。`/` の結果は常に浮動小数点数になり、整数の割り算には `//` を使います。

### 文字列

文字列は変更できない値です。`string` ライブラリの関数は `s:upper()` のようにメソッド形式でも呼べます。

```lua
local lang = "lua"
print(#lang, lang:upper(), lang:rep(3, "-"))   -- 3	LUA	lua-lua-lua
print(string.format("%.2f|%5d|%s", 3.14159, 42, "ok"))  -- 3.14|   42|ok
print(lang:sub(1, 2), lang:sub(-1))            -- lu	a（添字は 1 から）
print(("a,b,c"):find(",", 1, true))            -- 2	2（見つかった開始と終了位置）
print(("Hello"):byte(1), string.char(72))      -- 72	H
print(#"日本語", utf8.len("日本語"))           -- 9	3（# はバイト数）

local long = [[
長い文字列は二重の角かっこで囲むと
改行もエスケープ（\n など）もそのまま書けます]]
print(long)
```

`#` はバイト数を返すので、日本語の文字数は `utf8.len` で数えます。リテラルに直接メソッドを呼ぶときは `("abc"):upper()` のように括弧で囲みます。

### 条件分岐

```lua
local score = 72

if score >= 80 then
  print("A")
elseif score >= 60 then
  print("B")             -- B
else
  print("C")
end

if score ~= 100 then print("満点ではない") end   -- ~= は「等しくない」

local label = score >= 60 and "合格" or "不合格" -- 三項演算子の代わり
print(label)                                     -- 合格

local name = nil
print(name or "ゲスト")                          -- ゲスト（nil なら既定値）
print(0 and "0 は真" or "偽")                    -- 0 は真
```

条件式で偽になるのは `false` と `nil` だけで、`0` や空文字列 `""` は真です。`and` / `or` は最後に評価した値そのものを返すので、既定値や三項演算子の代わりに使えます（ただし `a and b or c` は `b` が `false` / `nil` のとき期待どおりになりません）。

### ループ

```lua
for i = 1, 3 do              -- 1 から 3 まで（終わりの値を含む）
  io.write(i, " ")           -- 1 2 3
end
print()

for i = 10, 1, -3 do         -- 3 つ目は増分
  io.write(i, " ")           -- 10 7 4 1
end
print()

local n = 0
while n < 3 do
  n = n + 1                  -- += はないので n = n + 1 と書く
end

repeat                       -- 条件が真になるまで繰り返す（最低 1 回は実行）
  n = n - 1
until n == 0

for i = 1, 6 do
  if i % 2 == 1 then goto continue end   -- continue はないので goto で代用
  if i > 4 then break end
  io.write(i, " ")                       -- 2 4
  ::continue::
end
print()
```

Lua には `continue` 文も `+=` もありません。`goto` とラベル `::名前::` で次の繰り返しへ飛ぶのが定番の書き方です。

### 関数

関数は値なので、変数に入れたり引数に渡したりできます。複数の値を返せるのが Lua の特徴です。

```lua
local function greet(name, greeting)
  greeting = greeting or "こんにちは"      -- 省略された引数は nil
  return greeting .. "、" .. name
end
print(greet("Roberto"))                    -- こんにちは、Roberto
print(greet("Ann", "やあ"))                -- やあ、Ann

local function min_max(t)
  local lo, hi = math.huge, -math.huge
  for _, v in ipairs(t) do
    lo, hi = math.min(lo, v), math.max(hi, v)
  end
  return lo, hi                            -- 複数の値を返す
end
local lo, hi = min_max({5, 3, 9})
print(lo, hi)                              -- 3	9

local function sum(...)                    -- 可変長引数
  local total = 0
  for _, v in ipairs({...}) do total = total + v end
  return total, select("#", ...)           -- 合計と引数の個数
end
print(sum(1, 2, 3))                        -- 6	3

local function counter()                   -- クロージャ: 外側の変数を覚えている
  local c = 0
  return function() c = c + 1; return c end
end
local next_id = counter()
next_id()
print(next_id())                           -- 2

local double = function(x) return x * 2 end
print(double(21))                          -- 42
```

関数呼び出しの引数が文字列リテラル 1 つかテーブル 1 つのときは、`print "hi"` や `f{1, 2}` のように括弧を省略できます。

### テーブル（配列として使う）

Lua のデータ構造は**テーブル**だけです。配列もハッシュもオブジェクトもテーブルで表します。配列として使うときの添字は **1 から**始まります。

```lua
local nums = {3, 1, 2}
table.insert(nums, 5)              -- 末尾に追加
table.insert(nums, 1, 0)           -- 1 番目に挿入
print(#nums, nums[1], nums[#nums]) -- 5	0	5（# は要素数）
print(table.remove(nums))          -- 5（末尾を取り出す）

table.sort(nums)
print(table.concat(nums, ","))     -- 0,1,2,3

table.sort(nums, function(a, b) return a > b end)  -- 比較関数で降順
print(table.concat(nums, ","))     -- 3,2,1,0

for i, v in ipairs({"a", "b"}) do  -- ipairs は 1, 2, 3... と順に回る
  print(i, v)                      -- 1	a / 2	b
end

print(table.unpack({1, 2, 3}))     -- 1	2	3（テーブルを複数の値に展開）
local packed = table.pack(1, nil, 3)
print(packed.n)                    -- 3
```

途中に `nil` を含むテーブルでは `#` の結果が定まりません。配列には `nil` を入れないようにし、削除は `table.remove` を使います。

### テーブル（辞書として使う）

キーには文字列だけでなく、数値やテーブルなど `nil` 以外の値を使えます。`t.name` は `t["name"]` の省略形です。

```lua
local user = {name = "Ann", age = 20, ["favorite-color"] = "blue"}
user.email = "ann@example.com"        -- 追加
user.age = nil                        -- nil を入れると削除
print(user.name, user["favorite-color"], user.phone)  -- Ann	blue	nil

local keys = {}
for k in pairs(user) do               -- pairs は全キーを回る（順序は不定）
  keys[#keys + 1] = k
end
table.sort(keys)
print(table.concat(keys, ","))        -- email,favorite-color,name

local config = {
  db = {host = "localhost", port = 5432},
  tags = {"web", "cli"},
}
print(config.db.port, config.tags[2]) -- 5432	cli

local count = {}
for _, w in ipairs({"a", "b", "a"}) do
  count[w] = (count[w] or 0) + 1      -- 出現回数を数える定番の書き方
end
print(count.a, count.b)               -- 2	1
```

テーブルは参照で扱われます。別の変数に代入しても同じテーブルを指すので、コピーが必要なら自分で要素を写します。

### メタテーブルとオブジェクト指向

テーブルに**メタテーブル**を設定すると、存在しないキーの参照（`__index`）や演算子（`__add` など）の動きを変えられます。これを使ってクラスを表現します。

```lua
local Counter = {}
Counter.__index = Counter                 -- インスタンスにないキーは Counter から探す

function Counter.new(start)
  return setmetatable({value = start or 0}, Counter)
end

function Counter:increment(step)          -- : で定義すると self が暗黙の第 1 引数になる
  self.value = self.value + (step or 1)
  return self
end

local c = Counter.new():increment():increment(5)  -- c:increment() は c.increment(c) と同じ
print(c.value)                            -- 6

-- 継承
local Animal = {}
Animal.__index = Animal
function Animal.new(name) return setmetatable({name = name}, Animal) end
function Animal:speak() return self.name .. " は鳴いた" end

local Dog = setmetatable({}, {__index = Animal})  -- Dog にないものは Animal から探す
Dog.__index = Dog
function Dog.new(name) return setmetatable(Animal.new(name), Dog) end
function Dog:speak() return self.name .. ": ワン" end

print(Animal.new("ネコ"):speak())          -- ネコ は鳴いた
print(Dog.new("ポチ"):speak())             -- ポチ: ワン

-- 演算子のオーバーロード
local Vec = {}
Vec.__index = Vec
Vec.__add = function(a, b) return Vec.new(a.x + b.x, a.y + b.y) end
Vec.__tostring = function(v) return "(" .. v.x .. ", " .. v.y .. ")" end
function Vec.new(x, y) return setmetatable({x = x, y = y}, Vec) end

print(tostring(Vec.new(1, 2) + Vec.new(3, 4)))   -- (4, 6)
```

`obj:method(args)` は `obj.method(obj, args)` の糖衣構文です。定義側と呼び出し側で `:` と `.` を取り違えるのが、Lua で最もよくある間違いです。

### エラー処理

`error` でエラーを起こし、`pcall`（protected call）で受け止めます。`pcall` は成功したかどうかの真偽値と、結果またはエラーを返します。

```lua
local function parse_port(text)
  local port = tonumber(text)
  if not port then
    error("数値ではありません: " .. text, 0)   -- 0 で位置情報を付けない
  end
  if port < 1 or port > 65535 then
    error({code = "RANGE", port = port})      -- テーブルも投げられる
  end
  return port
end

print(pcall(parse_port, "8080"))              -- true	8080
print(pcall(parse_port, "http"))              -- false	数値ではありません: http

local ok, err = pcall(parse_port, "70000")
if not ok then print(err.code, err.port) end  -- RANGE	70000

local f = io.open("/no/such/file")            -- 失敗しやすい関数は nil とメッセージを返す
print(f)                                      -- nil

local ok2, msg = pcall(function()
  local value = assert(tonumber("abc"), "変換に失敗")   -- 偽ならエラー
  return value
end)
print(ok2, msg)                               -- false	変換に失敗（版によっては先頭に場所が付く）
```

`error` の第 2 引数を省略すると、メッセージの先頭に「ファイル名:行番号:」が付きます。`xpcall(f, debug.traceback)` を使うとスタックトレース付きでエラーを受け取れます。

### モジュールと require

モジュールは「テーブルを返す Lua ファイル」です。`require` で読み込むと、結果はキャッシュされて 2 回目以降は同じテーブルが返ります。

```lua
-- mylib/strings.lua
local M = {}

function M.capitalize(s)
  return (s:gsub("^%l", string.upper))
end

local function helper() end   -- local にした関数は外から見えない

return M
```

```lua
-- main.lua
local strings = require("mylib.strings")   -- . はディレクトリの区切りになる
print(strings.capitalize("lua"))            -- Lua
print(package.path ~= nil)                  -- true（検索パスは package.path で決まる）
```

```sh
lua main.lua
luarocks install penlight        # LuaRocks から外部モジュールを入れる
```

`require("mylib.strings")` は `package.path` のパターン（`./?.lua` など）の `?` を `mylib/strings` に置き換えてファイルを探します。

### 文字列パターン

Lua は正規表現の代わりに、軽量な独自の**パターン**を使います。`%d`（数字）、`%a`（英字）、`%s`（空白）、`%w`（英数字）のように `%` で文字クラスを表します。

```lua
local date = "2026-04-01"
local y, m, d = date:match("(%d+)-(%d+)-(%d+)")   -- キャプチャを返す
print(y, m, d)                                    -- 2026	04	01

for word in ("one two  three"):gmatch("%a+") do   -- 一致を順に取り出す
  io.write("[", word, "]")                        -- [one][two][three]
end
print()

print(("hello world"):gsub("o", "0"))             -- hell0 w0rld	2（置換後と回数）
print(("  trim me  "):match("^%s*(.-)%s*$"))      -- trim me（.- は最短一致）
print(("a.b"):find(".", 1, true))                 -- 2	2（true で特殊文字を無効化）
print(("key = value"):match("^(%w+)%s*=%s*(%w+)$"))  -- key	value
print(("$100"):gsub("%$", "USD "))                -- USD 100	1（% で特殊文字をエスケープ）
```

パターンには `|`（選択）や `{n,m}`（回数指定）がありません。複雑な解析には LuaRocks の LPeg などを使います。

### コルーチン

コルーチンは途中で一時停止（`yield`）して、後から続きを再開（`resume`）できる関数です。ジェネレーターや協調的なマルチタスクに使います。

```lua
local function range(n)
  return coroutine.wrap(function()      -- wrap は呼ぶたびに resume する関数を返す
    for i = 1, n do
      coroutine.yield(i)                -- 値を返して一時停止
    end
  end)
end

for i in range(3) do
  io.write(i, " ")                      -- 1 2 3
end
print()

local co = coroutine.create(function(a)
  local b = coroutine.yield(a * 2)      -- resume の引数が yield の戻り値になる
  return a + b
end)
print(coroutine.resume(co, 10))         -- true	20
print(coroutine.resume(co, 5))          -- true	15
print(coroutine.status(co))             -- dead
```

OpenResty や LÖVE などの環境では、ノンブロッキング I/O や非同期処理の裏側でコルーチンが使われています。

### 定数とグローバル宣言

Lua 5.4 から、ローカル変数に `<const>`（再代入不可）や `<close>`（スコープを抜けると後片付け）の属性を付けられます。

```lua
local MAX <const> = 100
-- MAX = 200   -- コンパイルエラー: attempt to assign to const variable 'MAX'

do
  local res <close> = setmetatable({}, {
    __close = function() print("後片付けしました") end,
  })
  print("処理中")
end                                    -- 処理中 / 後片付けしました
```

Lua 5.5 では `global` 宣言が入りました。ファイルの先頭で使うグローバル変数を宣言しておくと、宣言していない名前への代入をコンパイル時にエラーにでき、`local` の付け忘れを防げます。

```lua
-- Lua 5.5 以降
global print, string                  -- 使うグローバル変数を宣言
global VERSION <const> = "1.0"        -- 宣言と同時に初期化（読み取り専用）

local function shout(s)
  return string.upper(s) .. "!"
end
print(shout("lua " .. VERSION))       -- LUA 1.0!
-- count = 1   -- コンパイルエラー: variable 'count' not declared
```

5.5 では数値 `for` の制御変数も読み取り専用になりました（ループ内で書き換えるとエラー）。

### よく使う標準ライブラリ

```lua
-- 数学
print(math.floor(3.7), math.ceil(3.2), math.max(3, 9, 2))  -- 3	4	9
print(math.abs(-5), math.tointeger(4.0), math.huge)        -- 5	4	inf
math.randomseed(42)
local r = math.random(1, 6)                                -- 1〜6 の整数
print(r >= 1 and r <= 6)                                   -- true

-- 日付と時刻
local t = os.time({year = 2026, month = 4, day = 1, hour = 9, min = 30})
print(os.date("%Y年%m月%d日 %H:%M", t))                    -- 2026年04月01日 09:30
print(os.date("%m/%d", t + 24 * 60 * 60))                  -- 04/02（秒単位で足す）
print(os.getenv("HOME") ~= nil)                            -- true

-- ファイル
local path = os.tmpname()
local f = assert(io.open(path, "w"))
f:write("1行目\n", "2行目\n")
f:close()
for line in io.lines(path) do io.write("[", line, "]") end -- [1行目][2行目]
print()
os.remove(path)

-- UTF-8
for _, code in utf8.codes("日本") do io.write(code, " ") end  -- 26085 26412
print()
print(utf8.char(72, 105))                                   -- Hi
```

標準ライブラリは意図的に小さく作られています。JSON・HTTP・ファイルシステム操作などは、組み込み先の環境（Neovim の `vim.json` など）や LuaRocks のモジュール（lua-cjson、luasocket、luafilesystem など）を使います。

### 練習問題

文章中の単語の出現回数を数え、多い順（同数なら単語の辞書順）に上位 3 件を `{単語, 回数}` のテーブルの配列で返す関数 `top_words(text)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```lua
local function top_words(text, n)
  n = n or 3
  local count = {}
  for word in text:lower():gmatch("[%a']+") do
    count[word] = (count[word] or 0) + 1
  end

  local list = {}
  for word, c in pairs(count) do
    list[#list + 1] = {word, c}
  end
  table.sort(list, function(a, b)
    if a[2] ~= b[2] then return a[2] > b[2] end   -- 回数の多い順
    return a[1] < b[1]                            -- 同数なら辞書順
  end)

  return {table.unpack(list, 1, math.min(n, #list))}
end

for _, pair in ipairs(top_words("The cat and the hat. The END and the start")) do
  print(pair[1], pair[2])
end
-- the	4
-- and	2
-- cat	1
```

`pairs` で回すハッシュ部分は順序が決まらないので、いったん配列に移してから `table.sort` で並べます。比較関数は「a を b より前に置くなら true」を返します。`table.unpack(list, 1, k)` で先頭 k 件を取り出し、`{}` で囲んで新しい配列にしています。

</details>
