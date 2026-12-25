---
can:
  - { text: C のアプリの計算ルールを、アプリを作り直さずに差し替えられる, see: C のアプリに Lua のルールを組み込む }
  - { text: 何秒も続くゲームの場面を、起きる順に並べた台本として書ける, see: LÖVE で会話の場面を台本にする }
  - { text: エディタに、自分だけのコマンドとキー操作を足せる, see: Neovim に TODO 一覧のコマンドを足す }
  - { text: Web サーバーの中で、複数の API の結果を待たせずに 1 つにまとめられる, see: OpenResty で 2 つの API をまとめる }
  - { text: 読みやすい設定用の書式やテンプレートを、数十行で自作できる, see: HTML テンプレートを関数に変える }
checked: Lua 5.5.1 と 5.4.6 で実行し、同じ出力を確認。LuaJIT 2.1、Neovim 0.13.0、LÖVE 11.5、OpenResty 1.31.9.1、Redis 7.0.15。LÖVE は仮想画面での表示確認
---

## この言語ならではの書き方

### かっこを省いた呼び出しで設定を書く

> 関数呼び出しだけで、専用の設定ファイルのような見た目を作る。

```lua
local tasks = {}
local function task(name)
  return function(def)               -- 1 回目の呼び出しで名前、2 回目で中身を受け取る
    def.name = name
    tasks[#tasks + 1] = def
  end
end

task "build" {
  "luac -p src/*.lua",               -- キーのない項目は 1, 2, … に入る
  "tar czf app.tgz src",
  needs = { "lint" },
  timeout = 5 * 60,
}
for _, dir in ipairs { "src", "spec" } do
  task("lint-" .. dir) { "luacheck " .. dir }
end

for _, t in ipairs(tasks) do print(t.name, #t, t[1], t.timeout) end
-- build	2	luac -p src/*.lua	300
-- lint-src	1	luacheck src	nil
-- lint-spec	1	luacheck spec	nil
```

`task "build" { … }` は `task("build")({ … })` と同じです。引数が文字列かテーブルの 1 つだけならかっこを省けるので、関数を返す関数を 2 回呼ぶと「種類、名前、中身」と並ぶ書式になります。テーブルは順番のある項目と名前付きの項目を 1 つに混ぜられ、手順と設定が同じ `{}` に収まります。中身は普通の Lua なので、計算も `for` も書けます。

かっこを省けるのは、引数が `"…"` や `{…}` そのもののときだけです。`task "lint-" .. dir { … }` は `task "lint-"` までが 1 つの呼び出しになり、`unexpected symbol near '..'` という構文エラーで止まります。連結した名前は `task("lint-" .. dir)` と囲みます。

### 無いキーが読まれたときに動く関数

> 計算結果をためるテーブルや、書き間違いを見つける設定を、普通の `t.key` の形で使う。

```lua
local calls = 0
local rgb = setmetatable({}, {
  __index = function(t, hex)               -- t に hex がないときだけ呼ばれる
    calls = calls + 1
    local r, g, b = hex:match("^#(%x%x)(%x%x)(%x%x)$")
    t[hex] = { tonumber(r, 16), tonumber(g, 16), tonumber(b, 16) }
    return t[hex]                          -- 次からは普通のキーとして見つかる
  end,
})
print(rgb["#ff8800"][1], rgb["#ff8800"][2], calls)  -- 255	136	1

local function readonly(data)
  return setmetatable({}, {                -- 空のテーブルを見せて、読み書きをここで受ける
    __index = function(_, key)
      if data[key] == nil then error("設定にない名前: " .. key, 2) end
      return data[key]
    end,
    __newindex = function(_, key) error("書き換え禁止: " .. key, 2) end,
  })
end
local config = readonly { port = 8080, debug = false }
print(config.port, config.debug)                        -- 8080	false
print(pcall(function() return config.prot end))         -- false	config.lua:23: 設定にない名前: prot
print(pcall(function() config.port = 80 end))           -- false	config.lua:24: 書き換え禁止: port
```

無いキーの参照は、普段は `nil` を返すだけで、`config.prot` のような書き間違いは素通りします。`__index` に関数を置くと、そこで値を作ることもエラーにすることもできます。`__newindex` は、無いキーへの代入のときに呼ばれます。`error` の第 2 引数の `2` は、エラーの場所を「この関数を呼んだ行」にする指定です。

`__index` が動くのは無いキーのときだけなので、`readonly` は中身を `data` に隠し、表のテーブルを空のままにしています。そのため `#config` は 0 で、`pairs(config)` は何も返しません。`__index` の中で `t[hex]` を代入より先に読むと、自分自身を呼び続けて `C stack overflow` になります。先に読むときは `rawget(t, hex)` を使います。

### 複数の戻り値が 1 つに減る場所

> 関数の戻り値を、増やしも減らしもせずに別の関数へ渡す。

```lua
local function pos() return 10, 20 end
print(pos(), pos())                 -- 10	10	20（最後の呼び出しだけが全部残る）
print((pos()))                      -- 10（かっこで囲むと 1 つになる）
print(#{ pos(), pos() }, #{ pos(), name = "a" })  -- 3	1

local price = "1,234"
print(price:gsub(",", ""))          -- 1234	1（gsub は置き換えた回数も返す）
print(pcall(tonumber, price:gsub(",", "")))
-- false	bad argument #2 to 'tonumber' (base out of range)
print(tonumber((price:gsub(",", ""))))  -- 1234

local function counted(label, fn, ...)
  local function finish(...)        -- 戻り値を全部、引数として受け直す
    print(label, select("#", ...) .. " 個")
    return ...
  end
  return finish(fn(...))
end
print(counted("find", string.find, "key=value", "(%w+)=(%w+)"))
-- find	4 個
-- 1	9	key	value
```

複数の戻り値は配列ではなく、「並びの最後にあるときだけ全部が残る」値です。途中に書いた呼び出しと、かっこで囲んだ呼び出しは 1 つに切り詰められます。`gsub` の回数が `tonumber` の第 2 引数（何進数か）として渡るのは、これを知らないと原因が分かりにくい間違いです。

`{ … }` に集めて `table.unpack` で戻す方法は、途中に `nil` があると個数が狂います。`finish(fn(...))` のように関数の引数で受け直せば、`nil` も個数もそのまま渡ります。

### 置き換え先を関数で決める gsub

> 入れ子になった `${A:-${B:-既定値}}` を、数行の再帰で展開する。

```lua
local vars = { user = "Ann", count = 3 }
print((("%{user} さんに %{count} 件、%{when}"):gsub("%%{(%w+)}", vars)))
-- Ann さんに 3 件、%{when}

local function expand(s, env)
  return (s:gsub("%$(%b{})", function(ref)          -- ref は波かっこごと渡される
    local name, default = ref:match("^{([%w_]+):?%-?(.*)}$")
    return env[name] or expand(default, env)
  end))
end
local url = "postgres://${DB_HOST:-${HOST:-localhost}}:${DB_PORT:-5432}/app"
print(expand(url, {}))                                     -- postgres://localhost:5432/app
print(expand(url, { HOST = "10.0.0.5", DB_PORT = 6432 }))  -- postgres://10.0.0.5:6432/app

print((("category cat concat"):gsub("%f[%w]cat%f[%W]", "dog")))  -- category dog concat
```

`gsub` の 3 つ目の引数には、文字列のほかにテーブルと関数を渡せます。テーブルなら一致した部分をキーにして引き、関数なら呼んだ結果に置き換えます。`nil` か `false` が返ると、元の文字のまま残ります。

`%b{}` は「対になる `{` と `}` まで」を表す Lua 独自のパターンで、入れ子の深さを数えてくれます。JavaScript や Python の標準の正規表現では、この対応を数えられません。`%f[%w]` は「ここから英数字が始まる境目」で、正規表現の `\b` の代わりになります。

置き換え先が文字列のときは `%` が特別な意味を持ち、`("x"):gsub("x", "50%")` は `invalid use of '%' in replacement string` になります。外から来た文字列に置き換えるときは、`function() return s end` と関数で包みます。

### for が呼ぶ関数を自分で作る

> 名前の順に並べた辞書や隣どうしの組を、`for` でそのまま回せるようにする。

```lua
local function sorted(t)
  local keys = {}
  for k in next, t do keys[#keys + 1] = k end  -- pairs(t) が返すのも next と t
  table.sort(keys)
  local i = 0
  return function()                            -- for が 1 周ごとに呼ぶ
    i = i + 1
    return keys[i], t[keys[i]]                 -- 1 つ目が nil になったら終わり
  end
end
for name, ms in sorted { web = 12, api = 40, db = 7 } do io.write(name, "=", ms, " ") end
print()                                        -- api=40 db=7 web=12

local function step(list, i)                   -- 前回の i を受け取って、次の組を返す
  i = i + 1
  if list[i + 1] then return i, list[i], list[i + 1] end
end
local function neighbors(list) return step, list, 0 end
for i, a, b in neighbors { 120, 135, 90 } do print(i, b - a) end
-- 1	15
-- 2	-45
```

`for … in` が受け取るのはコレクションではなく、「次を返す関数、毎回渡す値、最初の値」の 3 つです。1 周ごとに `関数(毎回渡す値, 前回の 1 つ目の値)` を呼び、1 つ目が `nil` になるまで続けます。`step` のように前回の値から次が決まるなら、クロージャを作らずに書けます。

配列をそのまま渡すと `for _, v in { 1, 2 } do` は `attempt to call a table value` で止まります。テーブルを関数として呼ぼうとするためで、`ipairs` の付け忘れを疑います。`pairs` で回しながら今のキーに `nil` を入れて消すのは安全ですが、新しいキーを足したときの動作は保証されません。

### 演算子で SQL の条件を組み立てる

> `&` や `~` に自分の意味を与えて、条件式を値として持ち運ぶ。

```lua
local Cond = {}
Cond.__index = Cond
local function cond(sql, ...) return setmetatable({ sql = sql, args = { ... } }, Cond) end

local function join(op)
  return function(a, b)
    local c = cond(("(%s %s %s)"):format(a.sql, op, b.sql), table.unpack(a.args))
    table.move(b.args, 1, #b.args, #c.args + 1, c.args)   -- b の値を後ろに足す
    return c
  end
end
Cond.__band, Cond.__bor = join("AND"), join("OR")         -- a & b、a | b
Cond.__bnot = function(a) return cond("NOT " .. a.sql, table.unpack(a.args)) end  -- ~a

local col = setmetatable({}, { __index = function(_, name)  -- col.age で列を作る
  return {
    eq = function(_, v) return cond(name .. " = ?", v) end,
    ge = function(_, v) return cond(name .. " >= ?", v) end,
  }
end })

local adult = col.age:ge(20)
local q = adult & (col.city:eq("東京") | ~col.active:eq(true))
print(q.sql)                  -- (age >= ? AND (city = ? OR NOT active = ?))
print(table.unpack(q.args))   -- 20	東京	true
```

`&`、`|`、`~` は本来は整数のビット演算ですが、`__band`、`__bor`、`__bnot` を持つテーブルに使うとその関数が呼ばれます（5.3 以降）。戻り値は真偽値でなくてよいので、式から SQL と値の組を作れます。値は `?` に分けてあり、文字列の埋め込みによる SQL インジェクションが起きません。

`col.age >= 20` とは書けません。比較の演算子は、`__le` などの関数が何を返しても結果を `true` か `false` に変えるからです。`and`、`or`、`not` は動きを変えられません。構文解析ライブラリの LPeg も同じ手法で、5.1 にもある `*`（連結）と `+`（選択）を使います。

## 一歩進んだ記法

### _ENV を差し替えて設定を読む

> 設定ファイルを Lua で書けるようにしつつ、使える関数を絞る。

```lua
local function read_config(text)
  local env = { hours = function(n) return n * 3600 end, max = math.max }  -- 使わせる関数だけ
  local chunk, err = load(text, "=config", "t", env)    -- "t" はバイトコードを断る指定
  if not chunk then return nil, err end
  local ok, e = pcall(chunk)
  if not ok then return nil, e end
  env.hours, env.max = nil, nil
  return env                                            -- 代入された変数が、そのまま設定になる
end

local config = read_config [[
  port = 8080
  session = hours(12)
  workers = max(2, port // 4000)
]]
print(config.port, config.session, config.workers)      -- 8080	43200	2

print(read_config "os.remove('data.db')")
-- nil	config:1: attempt to index a nil value (global 'os')
print(read_config "port = = 1")
-- nil	config:1: unexpected symbol near '='
```

Lua のグローバル変数は特別な置き場所ではなく、`_ENV` というテーブルの項目です。`port = 8080` は `_ENV.port = 8080` の省略で、`load` の第 4 引数はこの `_ENV` を決めます。渡したテーブルにない `os` や `io` は `nil` になり、ファイルには触れません。`load` は文字列を関数に変えるだけで、実行は `chunk()` を呼んだときです。

これだけでは、終わらないループを止められません。命令の数を数えるフックを付けて打ち切ります。

```lua
local function run_limited(fn, steps)
  local co = coroutine.create(fn)
  debug.sethook(co, function() error("時間切れ", 0) end, "", steps)  -- steps 命令ごとに呼ぶ
  return coroutine.resume(co)
end
print(run_limited(load "while true do end", 1e6))       -- false	時間切れ
```

文字列のメソッドは `_ENV` を通らないので、`("x"):rep(1e9)` でメモリを使い切ることはできてしまいます。見知らぬ人のコードを動かすなら、プロセスごと分けて上限を付けます。

### 末尾呼び出しで状態を移る

> 状態ごとの関数が互いを呼び続けても、スタックが増えない。

```lua
local function parse_csv(line)
  local fields, buf, pos = {}, {}, 0
  local outside, quoted                          -- 互いに呼び合うので、先に宣言する
  local function read() pos = pos + 1; return line:sub(pos, pos) end
  local function push() fields[#fields + 1] = table.concat(buf); buf = {} end

  function outside()                             -- 引用符の外
    local c = read()
    if c == '"' then return quoted() end
    if c == "," then push(); return outside() end
    if c == "" then push(); return fields end
    buf[#buf + 1] = c
    return outside()
  end
  function quoted()                              -- 引用符の中
    local c = read()
    if c == "" then error("引用符が閉じていません", 0) end
    if c ~= '"' then buf[#buf + 1] = c; return quoted() end
    if line:sub(pos + 1, pos + 1) ~= '"' then return outside() end
    buf[#buf + 1] = read()                       -- "" は引用符 1 文字
    return quoted()
  end
  return outside()
end

for i, f in ipairs(parse_csv('7,"東京, 港区","13"" 画面"')) do print(i, f) end
-- 1	7
-- 2	東京, 港区
-- 3	13" 画面
print(#parse_csv(("x"):rep(1000000))[1])         -- 1000000（100 万回呼んでも止まらない）
print(pcall(parse_csv, '1,"abc'))                -- false	引用符が閉じていません
```

`return f()` の形の呼び出しは、いまの関数の場所を次の関数がそのまま使います。言語の仕様で決まっているので、最適化の設定に左右されません。「いまどの状態か」を変数に持って `while` と `if` で振り分ける代わりに、状態を関数、移動を `return` として書けます。

関数を呼んだあとに仕事が残る形は、末尾呼び出しになりません。

```lua
local function count(n)
  if n == 0 then return 0 end
  return 1 + count(n - 1)                        -- 戻ってから 1 を足す
end
print(pcall(count, 1000000))                     -- false	count.lua:3: stack overflow
```

`return (f())` も、戻り値を 1 つに減らす仕事が残るので同じです。

### コルーチンで待ち時間を隠す

> 待つ処理を、コールバックも `await` も付けずに上から順に書く。

```lua
local now, waiting = 0, {}
local function resume(co)
  local ok, err = coroutine.resume(co)
  if not ok then print("失敗: " .. err) end        -- 調べないと、エラーは黙って消える
end
local function spawn(fn) resume(coroutine.create(fn)) end

local function sleep(sec)                         -- 起こす時刻を登録して、止まる
  table.insert(waiting, { at = now + sec, co = coroutine.running() })
  coroutine.yield()
end
local function run()
  while #waiting > 0 do
    table.sort(waiting, function(a, b) return a.at < b.at end)
    local t = table.remove(waiting, 1)
    now = t.at                                    -- 実際に待つ代わりに、時計を進める
    resume(t.co)
  end
end

local function download(name, sec)                -- 止まることは、名前にも型にも表れない
  sleep(sec)
  print(now .. " 秒: " .. name)
end
spawn(function()
  for _, name in ipairs { "地図", "音楽" } do download(name, 3) end
end)
spawn(function() download("画像", 4); error("保存できません", 0) end)
run()
-- 3 秒: 地図
-- 4 秒: 画像
-- 失敗: 保存できません
-- 6 秒: 音楽
```

`coroutine.yield` は、呼び出しの深さに関係なく、コルーチン全体を止めます。`download` の中の `sleep` で止まっても、外側の `for` に特別な印は要りません。`async` を付けた関数しか `await` できない言語と違い、同期の関数を後から待つ関数に変えても、呼ぶ側はそのままです。`run` の中身をソケットの監視に替えると、実際の通信を並べて待つ仕組みになります。OpenResty も、この考え方でコルーチンを動かしています。

同時に動くのは常に 1 つで、切り替わるのは `yield` のところだけです。計算を速くする目的には使えません。コルーチンの外で `sleep` を呼ぶと、`attempt to yield from outside a coroutine` になります。

### 弱いテーブルで付け足しの情報を持つ

> 本体が消えたら一緒に消えるメモや、使い回し用の置き場を作る。

```lua
local seen = setmetatable({}, { __mode = "k" })    -- キーを弱い参照で持つ
local function visit(player) seen[player] = (seen[player] or 0) + 1 end
local function size(t) local n = 0; for _ in pairs(t) do n = n + 1 end; return n end

local ann, bob = { name = "Ann" }, { name = "Bob" }
visit(ann); visit(ann); visit(bob)
print(seen[ann], size(seen))    -- 2	2
bob = nil                       -- 本体を手放すと、seen の記録も消える
collectgarbage()
print(size(seen))               -- 1

local sprites = setmetatable({}, { __mode = "v" }) -- 値を弱い参照で持つ
local function load_sprite(path)
  if not sprites[path] then
    print("読み込み " .. path)
    sprites[path] = { path = path }
  end
  return sprites[path]
end
local a, b = load_sprite("cat.png"), load_sprite("cat.png")  -- 読み込み cat.png
print(a == b)                                                -- true
a, b = nil, nil
collectgarbage()
load_sprite("cat.png")                                       -- 読み込み cat.png（消えていた）
```

テーブルをキーにできるので、`player` に項目を足さなくても、外の `seen` に情報を持てます。ただし普通のテーブルでは、`seen` がキーを指し続けるため、使い終わった `bob` がメモリに残ります。`__mode` を付けると、ほかから指されなくなった時点でガベージコレクションの対象になります。

消えるのは回収が動いたときで、すぐではありません。例では `collectgarbage()` で強制しています。文字列、数値、真偽値は対象にならないので、文字列をキーにした `"k"` のテーブルは減りません。

### LuaJIT の FFI で C を直接呼ぶ

> C の宣言を貼り付けるだけで、共有ライブラリの関数と構造体を使う。

LuaJIT だけの機能です。標準の Lua で C の関数を呼ぶには、つなぎの C コードを書いてコンパイルします。

```lua
local ffi = require "ffi"
ffi.cdef [[
  typedef struct { uint8_t r, g, b, a; } pixel;
  unsigned long compressBound(unsigned long len);
  int compress(uint8_t *dest, unsigned long *dest_len, const void *src, unsigned long len);
]]
local zlib = ffi.load("z")                        -- libz.so を開く

local W, H = 1920, 1080
local image = ffi.new("pixel[?]", W * H)          -- 0 で埋まった C の配列
for i = 0, W * H - 1 do                           -- 添字は 0 から
  image[i].r, image[i].a = i % W / 8, 255
end

local size = ffi.new("unsigned long[1]", zlib.compressBound(ffi.sizeof(image)))
local out = ffi.new("uint8_t[?]", size[0])
print(zlib.compress(out, size, image, ffi.sizeof(image)))  -- 0（成功）
print(ffi.sizeof(image), tonumber(size[0]))                -- 8294400	52714
print(#ffi.string(out, size[0]) == size[0])                -- true（Lua の文字列にする）

image[0].r = 300
print(image[0].r)                                          -- 44
```

`ffi.cdef` には、C のヘッダーの宣言をそのまま書きます。`pixel[?]` は C と同じ並びのメモリで、1 画素 4 バイトです。全体で約 8 MB です。画素ごとに `{ r, g, b, a }` のテーブルを作ると、LuaJIT でも 300 MB を超えました。`image` は変換せずに C の関数へ渡せます。圧縮後の大きさは zlib の版で変わります。値を書き戻す引数には、`unsigned long[1]` のように長さ 1 の配列を渡します。

C と同じ危険も付いてきます。範囲の外の添字は調べられず、300 は 8 ビットに収まらないので 44 になります。OpenResty と LÖVE、多くの環境の Neovim は LuaJIT で動くので、そこでもこの書き方が使えます。

## 小さな実装例

### HTML テンプレートを関数に変える

> `<% for … do %>` を含むひな形を Lua のコードに書き直し、関数にする。

`<% %>` に Lua の文、`<%= %>` に値を書けるテンプレートエンジンです。`tmpl.lua` として保存します。

```lua
local ESCAPE = { ["<"] = "&lt;", [">"] = "&gt;", ["&"] = "&amp;", ['"'] = "&quot;", ["'"] = "&#39;" }

local function compile(src, name)
  local code, pos, after_code = { "local _ENV = ...; local out = {}; " }, 1, false
  local function text(s)
    if after_code and s:sub(1, 1) == "\n" then   -- <% %> だけの行は、改行を出力しない
      code[#code + 1] = "\n"
      s = s:sub(2)
    end
    code[#code + 1] = ("out[#out + 1] = %q; "):format(s)
  end
  for before, mark, body, next_pos in src:gmatch("(.-)<%%(=?)%s*(.-)%s*%%>()") do
    text(before)
    code[#code + 1] = (mark == "=" and "out[#out + 1] = escape(%s); " or "%s "):format(body)
    after_code, pos = mark ~= "=", next_pos
  end
  text(src:sub(pos))
  code[#code + 1] = "return table.concat(out)"

  local render = assert(load(table.concat(code), "=" .. name, "t"))
  return function(vars)
    vars.escape = function(v) return (tostring(v):gsub("[<>&\"']", ESCAPE)) end
    return render(setmetatable(vars, { __index = _G }))   -- vars にない名前は _G から探す
  end
end

local page = compile([[
<h1><%= title %></h1>
<ul>
<% for i, book in ipairs(books) do %>
  <li><%= i %>. <%= book.title %>（<%= math.floor(book.price * 1.1) %> 円）</li>
<% end %>
</ul>]], "list.html")

print(page { title = "新刊 <4 月>", books = { { title = "Lua & C", price = 2000 } } })
print(pcall(page, { title = "在庫", books = { { title = "値段なし" } } }))
```

```sh
lua tmpl.lua
```

```text
<h1>新刊 &lt;4 月&gt;</h1>
<ul>
  <li>1. Lua &amp; C（2200 円）</li>
</ul>
false	list.html:4: attempt to perform arithmetic on a nil value (field 'price')
```

ひな形の中の `for` や `if` を解釈する処理は書いていません。地の文を `out[#out + 1] = "…"` に、`<% %>` の中身をそのままの行に直してつなぐと、残りは Lua のコンパイラが引き受けます。書式の `%q` は、文字列を Lua のソースに書ける形で出力します。改行は改行のまま残るので、エラーの行番号がひな形の行と一致します。`local _ENV = ...` は、渡されたテーブルをこのコードの変数の置き場にする 1 行です。

`<% %>` には何でも書けるので、ひな形は自分で書いたものだけを読み込みます。

### 文字列の楽譜から WAV を作る

> `"l4 eefg gfed"` のような楽譜を読み、鳴らせる音声ファイルにする。

MML（文字で書く楽譜）を四角い波の音に変えて保存するコマンドです。`mml.lua` として保存します。

```lua
local RATE = 22050
local NOTE = { c = 0, d = 2, e = 4, f = 5, g = 7, a = 9, b = 11 }
local SIGN = { ["+"] = 1, ["-"] = -1, [""] = 0 }

local function notes(mml)                       -- 音を (高さ, 秒数) で 1 つずつ返す
  return coroutine.wrap(function()
    local set = { t = 120, o = 4, l = 4 }       -- テンポ、オクターブ、長さの初期値
    for cmd, sign, num, dot in mml:lower():gmatch("([a-z<>])([+-]?)(%d*)(%.?)") do
      local n = tonumber(num)
      if set[cmd] then set[cmd] = n
      elseif cmd == ">" then set.o = set.o + 1
      elseif cmd == "<" then set.o = set.o - 1
      elseif cmd == "r" or NOTE[cmd] then
        local sec = 240 / set.t / (n or set.l) * (dot == "." and 1.5 or 1)
        local key = NOTE[cmd] and NOTE[cmd] + SIGN[sign] + set.o * 12
        coroutine.yield(key and 440 * 2 ^ ((key - 57) / 12) or 0, sec)  -- 休符は 0
      end
    end
  end)
end

local function render(mml)
  local out = {}
  for freq, sec in notes(mml) do
    local n = math.floor(sec * RATE)
    for i = 0, n - 1 do                         -- 四角い波を、だんだん小さくする
      local wave = freq == 0 and 0 or (i * freq / RATE % 1 < 0.5 and 1 or -1)
      out[#out + 1] = string.pack("<i2", math.floor(wave * (1 - i / n) * 8000))
    end
  end
  return table.concat(out)
end

local pcm = render(arg[1])
local file = assert(io.open(arg[2], "wb"))
file:write(string.pack("<c4I4c4 c4I4I2I2I4I4I2I2 c4s4",
  "RIFF", 36 + #pcm, "WAVE",
  "fmt ", 16, 1, 1, RATE, RATE * 2, 2, 16,      -- 16 ビット、モノラル
  "data", pcm))                                 -- s4 は「4 バイトの長さ + 中身」
file:close()
print(("%s: %.1f 秒"):format(arg[2], #pcm / 2 / RATE))
```

```sh
lua mml.lua "t120 l4 o4 eefg gfed ccde e.d8d2" joy.wav   # joy.wav: 8.0 秒
file joy.wav
# joy.wav: RIFF (little-endian) data, WAVE audio, Microsoft PCM, 16 bit, mono 22050 Hz
```

`string.pack`（5.3 以降）は、書式の文字列に沿って値をバイト列に並べます。`<` はリトルエンディアン、`I4` は符号なし 4 バイト、`c4` は 4 文字ちょうどです。Lua の文字列は途中に 0 があってもよいバイトの並びなので、音声も画像も普通の文字列として扱えます。

`notes` は `t` や `o` の状態を持ったまま止まれるように、コルーチンで書いています。休符で `nil` を返すと `for` がそこで終わってしまうため、高さを 0 にしています。

### C のアプリに Lua のルールを組み込む

> 送料の決め方だけを外のファイルに出し、アプリを作り直さずに変えられるようにする。

注文ごとに `rules.lua` の関数を呼んで送料を決める、C のプログラムです。`shop.c` として保存します。

```c
#include <stdio.h>
#include <lauxlib.h>
#include <lua.h>
#include <lualib.h>

static int l_points(lua_State *L) {              // Lua から呼ばれる C の関数
    const char *user = luaL_checkstring(L, 1);   // 1 番目の引数
    lua_pushinteger(L, user[0] == 'A' ? 1200 : 30);
    return 1;                                    // 戻り値を 1 個積んだ、という意味
}

int main(void) {
    struct { const char *user, *area; double total; } orders[] = {
        {"Ann", "東京", 3000}, {"Bob", "沖縄", 9000}, {"Cat", "火星", 500},
    };
    lua_State *L = luaL_newstate();
    luaL_openlibs(L);
    lua_register(L, "points", l_points);
    if (luaL_dofile(L, "rules.lua") != LUA_OK) {
        fprintf(stderr, "%s\n", lua_tostring(L, -1));
        return 1;
    }
    for (int i = 0; i < 3; i++) {
        lua_getglobal(L, "shipping");            // 積む: 関数
        lua_newtable(L);                         // 積む: 引数にするテーブル
        lua_pushstring(L, orders[i].user);
        lua_setfield(L, -2, "user");             // 上から 2 番目のテーブルに入れて、値を降ろす
        lua_pushstring(L, orders[i].area);
        lua_setfield(L, -2, "area");
        lua_pushnumber(L, orders[i].total);
        lua_setfield(L, -2, "total");
        if (lua_pcall(L, 1, 2, 0) == LUA_OK) {   // 引数 1 個、戻り値 2 個で呼ぶ
            printf("%s: %g 円（%s）\n", orders[i].user, lua_tonumber(L, -2), lua_tostring(L, -1));
            lua_pop(L, 2);
        } else {
            printf("%s: ルールの誤り %s\n", orders[i].user, lua_tostring(L, -1));
            lua_pop(L, 1);
        }
    }
    lua_close(L);
}
```

```lua
-- rules.lua
local fee = { ["東京"] = 500, ["沖縄"] = 1500 }

function shipping(order)
  if points(order.user) >= 1000 then return 0, "会員特典" end
  local extra = order.total < 3000 and 200 or 0
  return fee[order.area] + extra, "通常"
end
```

```sh
sudo apt install liblua5.4-dev
gcc -o shop shop.c -I/usr/include/lua5.4 -llua5.4
./shop
# Ann: 0 円（会員特典）
# Bob: 1500 円（通常）
# Cat: ルールの誤り rules.lua:7: attempt to perform arithmetic on a nil value (field '?')
```

C と Lua は、値を積み下ろしする 1 本のスタックだけでやり取りします。`-1` が一番上、`-2` がその下で、Lua の複数の戻り値も順に積まれます。取り出した値を降ろし忘れるとスタックが増え続けるので、積んだ数と `lua_pop` の数をそろえます。

`lua_pcall` で呼ぶと、ルールの中のエラーは戻り値になり、アプリは次の注文へ進みます。`rules.lua` を書き換えて `./shop` をもう一度動かすだけで、新しい送料になります。Lua 5.5.1 を丸ごと静的リンクしても、できた実行ファイルは約 320 KB でした。

## ライブラリと組み合わせる

### Neovim に TODO 一覧のコマンドを足す

> 編集を止めずに `grep` を走らせ、結果をその場で移動できる一覧にする。

[Neovim](/entries/neovim/) には LuaJIT が入っていて、設定も拡張も Lua で書きます。Neovim 0.13 の例です。`~/.config/nvim/init.lua` に書きます。

```lua
vim.g.mapleader = " "
vim.o.number = true
vim.opt.listchars = { tab = "» ", trail = "·" }     -- "tab:» ,trail:·" に直して設定される
vim.cmd.colorscheme "habamax"

local function todos()
  local root = vim.fs.root(0, ".git") or vim.fn.getcwd()
  local grep = { "grep", "-rnE", "TODO|FIXME", "--exclude-dir=.git", "." }
  vim.system(grep, { cwd = root, text = true }, vim.schedule_wrap(function(result)  -- 終わったら呼ばれる
    local items = {}
    for file, line, text in result.stdout:gmatch("%./([^:\n]+):(%d+):%s*([^\n]*)") do
      local path = vim.fs.joinpath(root, file)
      items[#items + 1] = { filename = path, lnum = tonumber(line), text = text }
    end
    vim.fn.setqflist({}, " ", { title = "TODO", items = items })
    vim.notify(("%d 件の TODO"):format(#items))
    if #items > 0 then vim.cmd.copen() end
  end))
end

vim.api.nvim_create_user_command("Todos", todos, { desc = "TODO を一覧にする" })
vim.keymap.set("n", "<leader>t", todos, { desc = "TODO を一覧にする" })
```

`:Todos` かスペース、`t` の順に押すと、下に一覧が開き、Enter でその行へ移ります。

```text
src/a.lua|2| -- TODO: 引数を調べる
src/b.c|2| // FIXME: 戻り値
```

`vim.o` や `vim.cmd` は、メタテーブルを付けたテーブルです。`vim.o.number = true` という代入は `__newindex` が受けて実際の設定に変え、`vim.cmd.colorscheme` は `__index` がコマンド名から関数を作ります。`vim.o.nubmer = true` と書き間違えると、`Unknown option 'nubmer'` で止まります。

`vim.system` のコールバックは、画面を操作できないタイミングで呼ばれます。`vim.schedule_wrap` を外すと `E5560: Vimscript function "setqflist" must not be called in a fast event context` になります。Neovim の Lua は 5.1 相当なので、`//` や `<const>` は使えません。

### LÖVE で会話の場面を台本にする

> 「話す、歩く、また話す」という何秒もかかる場面を、1 つの関数に上から書く。

LÖVE は、`main.lua` に決まった名前の関数を書いて 2D ゲームを作るフレームワークです。LÖVE 11.5 の例です。

```sh
sudo apt install love
```

フォルダーに `main.lua` と、日本語の文字が入ったフォントを `font.ttf` という名前で置きます。LÖVE の標準フォントには日本語がありません。たとえば、無料の Noto Sans JP の `.ttf` をコピーします。

```lua
local player = { x = 60, y = 200 }
local guard = { x = 420, y = 200 }
local message, scene = "", nil

local function wait(sec)                        -- 1 コマごとに止まり、経過時間を受け取る
  while sec > 0 do sec = sec - coroutine.yield() end
end
local function say(text)
  message = text
  wait(1.5)
  message = ""
end
local function walk(who, x)
  while who.x ~= x do
    local step = 150 * coroutine.yield()
    who.x = who.x < x and math.min(who.x + step, x) or math.max(who.x - step, x)
  end
end

local function gate_event()                     -- 台本。起きる順に書く
  say("待て。この先は通せない。")
  walk(guard, player.x + 60)
  say("……その紋章は。失礼した。")
  walk(guard, 420)
  guard.open = true
end

function love.load()
  love.graphics.setFont(love.graphics.newFont("font.ttf", 20))
end

function love.update(dt)                        -- 1 コマごとに呼ばれる。dt は前回からの秒数
  if scene then
    assert(coroutine.resume(scene, dt))         -- 台本の続きを 1 コマ分だけ進める
    if coroutine.status(scene) == "dead" then scene = nil end
    return
  end
  if love.keyboard.isDown("right") then player.x = player.x + 220 * dt end
  if love.keyboard.isDown("left") then player.x = player.x - 220 * dt end
  if player.x > 300 and not guard.open then scene = coroutine.create(gate_event) end
end

function love.draw()
  love.graphics.setColor(0.2, 0.6, 1)
  love.graphics.circle("fill", player.x, player.y, 16)
  love.graphics.setColor(1, 0.5, 0.2)
  love.graphics.rectangle("fill", guard.x - 14, guard.y - 14, 28, 28)
  love.graphics.setColor(1, 1, 1)
  love.graphics.print(message, 40, 40)
end
```

```sh
love .    # 右キーで進むと番人が話しかけ、近づき、元の場所へ戻る
```

素の Lua では自分で書くループも、画面と入力の用意も LÖVE が受け持ち、`love.update` と `love.draw` を毎秒何十回も呼びます。その中で `os.execute("sleep 1.5")` のように待つと、画面ごと固まります。コルーチンを使わなければ、「いま何番目のせりふか」「あと何秒か」を変数に持ち、`update` の中で場合分けすることになります。

`coroutine.resume` に渡した `dt` は、止まっていた `coroutine.yield()` の戻り値になります。`resume` はエラーが起きても `false` を返すだけなので、`assert` で囲まないと台本の間違いに気づけません。

### OpenResty で 2 つの API をまとめる

> nginx の中で複数の API を同時に呼び、1 つの JSON にして返す。

OpenResty は、nginx に LuaJIT と通信用のライブラリを組み込んだ Web サーバーです。設定ファイルの中に Lua を書きます。公式サイト openresty.org のソースからは、次のように入れます（OpenSSL、PCRE2、zlib の開発用パッケージが要ります）。

```sh
tar xzf openresty-1.31.9.1.tar.gz && cd openresty-1.31.9.1
./configure && make && sudo make install    # /usr/local/openresty/bin/openresty に入る
```

空のフォルダーに `logs` フォルダーと、次の `nginx.conf` を作ります。

```nginx
worker_processes 1;
events {}
http {
  server {
    listen 8080;

    location = /page {
      default_type application/json;
      content_by_lua_block {
        local cjson = require "cjson"                  -- 同梱
        local function get(path)
          local res = ngx.location.capture(path)       -- 応答が来るまで、この処理だけ止まる
          return res.status == 200 and cjson.decode(res.body) or cjson.null
        end
        local user = ngx.thread.spawn(get, "/api/user")
        local cart = ngx.thread.spawn(get, "/api/cart")
        local _, u = ngx.thread.wait(user)
        local _, c = ngx.thread.wait(cart)
        ngx.say(cjson.encode { user = u, cart = c })
      }
    }

    location = /api/user {                             # 本来は proxy_pass で別のサーバーへ送る
      internal;
      content_by_lua_block { ngx.sleep(0.2) ngx.say('{"name":"Ann"}') }
    }
    location = /api/cart {
      internal;
      content_by_lua_block { ngx.sleep(0.2) ngx.say('[{"sku":"A1","qty":2}]') }
    }
  }
}
```

```sh
openresty -p . -c nginx.conf
curl -w '%{time_total} 秒\n' localhost:8080/page
# {"cart":[{"qty":2,"sku":"A1"}],"user":{"name":"Ann"}}   ← キーの順は実行によって変わる
# 0.205604 秒
openresty -p . -c nginx.conf -s stop        # 終わったら止める
```

0.2 秒かかる API を 2 つ呼んでも、合計は約 0.2 秒です。リクエストは 1 つずつ別のコルーチンで動き、`ngx.sleep` や `ngx.location.capture` で待つ間、nginx はほかのリクエストへ移ります。コールバックを書かずに、上から読める形のまま並行に動きます。`cjson.null` は JSON の `null` を表す値です。テーブルに `nil` を入れると、項目そのものが消えます。

nginx を通さずに待つと、この仕組みが効きません。2 か所の `ngx.sleep(0.2)` を `os.execute("sleep 0.2")` に替えて `/page` に 50 件を同時に送ると、`worker_processes 1` では 1 件ずつの処理になり、約 20 秒かかります（0.4 秒 × 50 件）。替える前は 1 秒もかかりません。

### Redis の中で在庫をまとめて減らす

> 「全部そろっていれば引く」という確認と更新を、割り込まれない 1 つの命令にする。

[Redis](/entries/redis/) には Lua 5.1 が入っていて、追加の導入は要りません。Redis 7.0 で動かした例です。`reserve.lua` として保存します。

```lua
-- KEYS に在庫のキー、ARGV にそれぞれの個数が入る
local want = {}                          -- 同じキーの個数は足し合わせる
for i, key in ipairs(KEYS) do
  if not string.match(ARGV[i] or "", "^[1-9]%d*$") then   -- 何か減らす前に全部調べる
    return redis.error_reply("ERR 個数は 1 以上の整数で指定します")
  end
  want[key] = (want[key] or 0) + tonumber(ARGV[i])
end
for _, key in ipairs(KEYS) do
  local left = tonumber(redis.call("GET", key) or 0)
  if left < want[key] then
    return { 0, key, left }              -- 1 つでも足りなければ、何も減らさずに終わる
  end
end
for i, key in ipairs(KEYS) do redis.call("DECRBY", key, ARGV[i]) end
return { 1 }
```

```sh
redis-cli MSET stock:pen 5 stock:book 1
redis-cli --eval reserve.lua stock:pen stock:book , 2 1   # 1
redis-cli --eval reserve.lua stock:pen stock:book , 2 1   # 0 stock:book 0
redis-cli MGET stock:pen stock:book                       # 3 0（2 回目は何も減っていない）
```

アプリの側で `GET` してから `DECRBY` を送ると、その間に別の客が最後の 1 個を買えます。スクリプトは終わるまでほかの命令を割り込ませないので、確認と更新の間に隙間がありません。往復の通信も 1 回で済みます。代わりに、長いスクリプトは Redis 全体を止めます。

値の変換に、普通の Lua と違うところがあります。

```sh
redis-cli EVAL 'return type(redis.call("GET", "none"))' 0   # boolean（無いキーは nil ではなく false）
redis-cli EVAL 'return 3.99' 0                              # 3（小数は切り捨て）
redis-cli EVAL 'return {1, nil, 3}' 0                       # 1（nil の手前まで）
```

無いキーを `== nil` で調べると、いつも偽になります。上の例のように `or 0` か `if not v` で受けます。小数を返したいときは、`tostring` で文字列にします。
