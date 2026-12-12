---
intro: Crystal の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードはそのまま .cr ファイルに貼って crystal run で実行できます。Ruby を知っていれば読みやすい一方、型の扱いは大きく違うので、その違いに注目して読んでください。
requires: Crystal 1.0 以降（最新の安定版は 1.22 系。Linux と macOS が主な対象で、Windows でも動く）
playground: https://play.crystal-lang.org/
resources:
  - { label: Crystal リファレンス（公式）, url: https://crystal-lang.org/reference/ }
  - { label: 標準ライブラリの API ドキュメント, url: https://crystal-lang.org/api/ }
  - { label: Crystal for Rubyists, url: https://crystal-lang.org/reference/crystal_for_rubyists/ }
  - { label: shards（依存管理ツール）, url: https://github.com/crystal-lang/shards }
---

### はじめの一歩

`hello.cr` を作って実行します。`main` 関数は不要で、ファイルの上から順に実行されます。

```crystal
puts "Hello, World!"
name = "Crystal"
puts "こんにちは、#{name} さん"
p name   # "Crystal"（p はデバッグ用に引用符付きで表示）
```

```sh
crystal run hello.cr             # コンパイルして実行
crystal build hello.cr --release # 最適化したバイナリ ./hello を作る
./hello
```

文法は Ruby によく似ていて、ブロックは `end` で閉じ、文末の `;` は不要です。ただし実行前にプログラム全体がコンパイルされ、型の誤りはその時点でエラーになります。

### 変数と型推論

型は代入した値から推論されるので、ほとんど書く必要がありません。`typeof` で確認できます。

```crystal
count = 3          # Int32
big = 3_i64        # Int64（接尾辞で型を指定）
price = 1.5        # Float64
title = "Stacklas" # String
ok = true          # Bool
letter = 'c'       # Char（シングルクォートは 1 文字）
status = :active   # Symbol
MAX_SIZE = 100     # 大文字で始まる名前は定数

p typeof(count), typeof(big), typeof(letter)  # Int32 / Int64 / Char
p 7 / 2, 7 // 2, 7 % 2, 2 ** 10               # 3.5 / 3 / 1 / 1024
p "42".to_i + 1, 42.to_s + "!"                # 43 / "42!"
p 1.5.round, 3.7.floor.to_i                   # 2.0 / 3

limit : Int32 = 10    # 型を明示することもできる
```

整数どうしの `/` は浮動小数点数を返し、切り捨ての整数除算は `//` です。整数の計算がオーバーフローすると、黙って桁あふれせずに例外になります。

### 文字列

Ruby と同じく `#{...}` で式を埋め込めます。文字列は変更できない値です。

```crystal
lang = "crystal"
puts "#{lang.upcase} は #{lang.size} 文字"   # CRYSTAL は 7 文字
puts "%.2f|%5d|%s" % {3.14159, 42, "ok"}     # 3.14|   42|ok

p "a,b,c".split(",").join("-")    # "a-b-c"
p "  spaces  ".strip              # "spaces"
p lang.includes?("st")            # true
p lang.starts_with?("cry")        # true
p lang.sub("c", "C")              # "Crystal"
p lang[0], lang[1..3], lang[-1]   # 'c' / "rys" / 'l'（1 文字の取り出しは Char）
p "日本語".size, "日本語".bytesize # 3 / 9

text = <<-EOS
  ヒアドキュメントは
  先頭の字下げがそろえて取り除かれます
  EOS
puts text
```

`'c'` は `Char`、`"c"` は `String` で、別の型です。Ruby のようにシングルクォートで文字列は書けません。

### 条件分岐

```crystal
score = 72

grade =
  if score >= 80
    "A"
  elsif score >= 60
    "B"
  else
    "C"
  end
puts grade                         # B

puts "合格" if score >= 60         # 後置 if
puts "要復習" unless score >= 80

result =
  case score
  when 90.. then "優"
  when 70...90 then "良"
  else "可"
  end
puts result                        # 良

value = [1, "two", :three].sample
message =
  case value
  when Int32  then "整数"          # 型で分岐できる
  when String then "文字列"
  else             "シンボル"
  end
puts message
```

`if` も `case` も値を返す式です。`case` の `when` に型を書くと、その分岐の中では変数がその型として扱われます。

### ループとイテレーター

Ruby と同じく、コレクションのメソッドにブロックを渡す書き方が中心です。

```crystal
3.times { |i| print i, " " }          # 0 1 2
puts
1.upto(3) { |i| print i, " " }        # 1 2 3
puts

%w[apple banana].each_with_index do |fruit, i|
  puts "#{i}: #{fruit}"               # 0: apple / 1: banana
end

n = 0
while n < 3
  n += 1
end
puts n                                # 3

(1..6).each do |x|
  next if x.odd?                      # 次の繰り返しへ
  break if x > 4                      # ループを抜ける
  print x, " "                        # 2 4
end
puts

p [1, 2, 3].map { |x| x * 10 }        # [10, 20, 30]
p [1, 2, 3].map(&.*(2))               # [2, 4, 6]（&. はブロック引数のメソッドを呼ぶ短縮形）
p %w[a b].map(&.upcase)               # ["A", "B"]
```

`&.メソッド名` は `{ |x| x.メソッド名 }` の短縮形です（Ruby の `&:メソッド名` に当たります）。

### メソッドと引数

引数や戻り値の型は省略でき、呼び出し時の型からコンパイラが推論します。型を書くと、その型以外を渡したときにコンパイルエラーになります。

```crystal
def greet(name, greeting = "こんにちは")
  "#{greeting}、#{name}"               # 最後の式が戻り値
end

puts greet("Ary")                      # こんにちは、Ary
puts greet("Ann", greeting: "やあ")    # やあ、Ann（引数名を指定して渡せる）

def add(a : Int32, b : Int32) : Int32  # 型を明示
  a + b
end
puts add(1, 2)                         # 3
# add(1, "2")   # コンパイルエラー: no overload matches

def describe(x : Int32)                # 型ごとにオーバーロードできる
  "整数 #{x}"
end

def describe(x : String)
  "文字列 #{x}"
end

puts describe(1), describe("a")        # 整数 1 / 文字列 a

def total(*nums)                       # 可変長引数
  nums.sum
end
puts total(1, 2, 3)                    # 6

def twice
  yield 1
  yield 2
end
twice { |n| puts "#{n} 回目" }         # 1 回目 / 2 回目
```

### 配列・ハッシュ・タプル

配列とハッシュは要素の型を持ちます。空のコレクションを作るときは要素の型を書きます。

```crystal
nums = [3, 1, 2]                   # Array(Int32)
nums << 5
p nums.sort, nums.max, nums.sum    # [1, 2, 3, 5] / 5 / 11
p nums.select(&.odd?)              # [3, 1, 5]
p nums.each_slice(2).to_a          # [[3, 1], [2, 5]]
p nums.first, nums.last(2)         # 3 / [2, 5]

empty = [] of String               # 空の配列には型が必要
empty << "a"
p empty                            # ["a"]

user = {"name" => "Ann", "city" => "Tokyo"}   # Hash(String, String)
user["email"] = "ann@example.com"
p user["name"]                     # "Ann"
p user["phone"]?                   # nil（? 付きはないとき nil を返す）
p user.fetch("phone", "未登録")    # "未登録"
user.each { |key, value| puts "#{key}=#{value}" }

counts = Hash(String, Int32).new(0)  # 既定値 0 のハッシュ
%w[a b a c a].each { |w| counts[w] += 1 }
p counts                           # {"a" => 3, "b" => 1, "c" => 1}
p %w[a b a].tally                  # {"a" => 2, "b" => 1}

point = {1, 2}                     # Tuple(Int32, Int32)（固定長・変更不可）
x, y = point
p x + y                            # 3
config = {host: "localhost", port: 5432}   # NamedTuple
p config[:port]                    # 5432
```

`user["phone"]` のように `?` を付けずに存在しないキーを読むと、実行時に `KeyError` になります。`{name: "Ann"}` の形はハッシュではなく **NamedTuple** になる点も Ruby との違いです。

### nil とユニオン型

Crystal の変数は複数の型の候補を持つことができ、これを**ユニオン型**と呼びます。`nil` になるかもしれない値は `String | Nil`（短く `String?`）型になり、そのままではメソッドを呼べません。

```crystal
def find_email(name : String) : String?
  name == "ann" ? "ann@example.com" : nil
end

email = find_email("bob")
# email.size   # コンパイルエラー: undefined method 'size' for Nil

if email                              # nil でなければ、この中では String として扱える
  puts email.size
else
  puts "未登録"                       # 未登録
end

puts find_email("ann").try(&.size)    # 15（nil でなければブロックを実行）
puts find_email("bob") || "既定値"    # 既定値

value = rand < 0.5 ? 1 : "one"
p typeof(value)                       # (Int32 | String)
if value.is_a?(Int32)
  p value + 1                         # この中では Int32
end
```

nil チェックをしないとコンパイルが通らないので、いわゆる「nil の参照エラー」が実行時に起きにくくなります。確実に nil でないとわかっている場合は `.not_nil!` も使えますが、nil だと例外になります。

### クラスと構造体

インスタンス変数は `@` で始めます。`getter`・`setter`・`property` マクロで読み書き用のメソッドが作られます。

```crystal
class Counter
  getter value : Int32

  def initialize(@value = 0)       # 引数を直接インスタンス変数に代入
  end

  def increment(step = 1)
    @value += step
    self
  end

  def to_s(io : IO)                # puts したときの表示
    io << "Counter(" << @value << ")"
  end
end

c = Counter.new.increment.increment(5)
puts c                             # Counter(6)
p c.value                          # 6

struct Point                       # 構造体は値型（代入でコピーされる）
  getter x : Int32, y : Int32

  def initialize(@x, @y)
  end

  def +(other : Point)
    Point.new(x + other.x, y + other.y)
  end
end

p Point.new(1, 2) + Point.new(3, 4)  # Point(@x=4, @y=6)

record Tool, name : String, stars : Int32 = 0   # 不変の値オブジェクトを 1 行で
tool = Tool.new("kemal", 3700)
p tool.name                        # "kemal"
p tool.copy_with(stars: 4000).stars  # 4000
```

クラスは参照型で、構造体（`struct`）は値型です。小さく変更しないデータは `struct` や `record` にするとメモリの割り当てが減り、高速になります。

### モジュール・継承・抽象クラス

```crystal
module Describable                       # モジュールをクラスに混ぜ込む
  def describe
    "#{self.class.name} の面積は #{area.round(2)}"
  end
end

abstract class Shape
  include Describable
  abstract def area : Float64            # サブクラスで必ず実装する
end

class Circle < Shape
  def initialize(@r : Float64)
  end

  def area : Float64
    Math::PI * @r ** 2
  end
end

class Rect < Shape
  def initialize(@w : Float64, @h : Float64)
  end

  def area : Float64
    @w * @h
  end
end

shapes = [Circle.new(1.0), Rect.new(2.0, 3.0)] of Shape
shapes.each { |s| puts s.describe }      # Circle の面積は 3.14 / Rect の面積は 6.0

module Geometry                          # 名前空間としてのモジュール
  def self.distance(x1, y1, x2, y2)
    Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
  end
end
p Geometry.distance(0, 0, 3, 4)          # 5.0
```

### ジェネリクス

クラスに型引数を付けると、いろいろな型に使える入れ物を作れます。

```crystal
class Stack(T)
  def initialize
    @items = [] of T
  end

  def push(item : T)
    @items << item
    self
  end

  def pop : T?
    @items.pop?
  end

  def size
    @items.size
  end
end

ints = Stack(Int32).new
ints.push(1).push(2)
p ints.pop, ints.size                # 2 / 1

words = Stack(String).new.push("a")
p words.pop, words.pop               # "a" / nil
# ints.push("x")   # コンパイルエラー: 型が合わない
```

標準ライブラリの `Array(T)` や `Hash(K, V)` も同じ仕組みで作られています。

### 例外処理

`raise` で例外を投げ、`begin ... rescue ... ensure ... end` で受け止めます。Ruby と同じ形です。

```crystal
class PortError < Exception
end

def parse_port(text : String) : Int32
  port = text.to_i? || raise PortError.new("数値ではありません: #{text}")
  raise PortError.new("範囲外のポート番号: #{port}") unless (1..65535).includes?(port)
  port
end

["8080", "http", "70000"].each do |input|
  begin
    puts parse_port(input)             # 8080
  rescue ex : PortError
    puts "エラー: #{ex.message}"       # エラー: 数値ではありません: http など
  ensure
    puts "-- #{input} を処理しました"
  end
end

begin
  "abc".to_i                           # ? なしの変換は失敗すると例外
rescue ex : ArgumentError
  puts ex.class                        # ArgumentError
end
```

`to_i?` のように `?` で終わるメソッドは、失敗時に例外の代わりに `nil` を返します。例外を使わずに済む場面では `?` 付きの版と nil チェックを組み合わせるのが Crystal らしい書き方です。

### 並行処理（Fiber と Channel）

`spawn` で軽量なスレッド（Fiber）を起動し、`Channel` で値を受け渡します。I/O を待っている間に別の Fiber が動くので、多数の接続を少ないリソースでさばけます。

```crystal
channel = Channel(String).new

3.times do |i|
  spawn do
    sleep(((3 - i) * 10).milliseconds)   # 時間のかかる処理の代わり
    channel.send("ジョブ #{i} 完了")
  end
end

3.times { puts channel.receive }         # 終わった順に受け取る
# ジョブ 2 完了 / ジョブ 1 完了 / ジョブ 0 完了

results = Channel(Int32).new(10)         # バッファ付きチャネル
spawn do
  (1..3).each { |n| results.send(n * n) }
  results.close
end
while value = results.receive?           # close されると nil
  print value, " "                       # 1 4 9
end
puts
```

Go の goroutine とチャネルに近い考え方です。`HTTP::Server` もリクエストごとに Fiber を使って並行に処理します。

### マクロ

マクロはコンパイル時にコードを生成する仕組みです。`getter` や `property`、`record` もマクロで作られています。

```crystal
macro define_flags(*names)
  {% for name in names %}
    def {{name.id}}? : Bool
      @flags.includes?({{name.stringify}})
    end
  {% end %}
end

class Feature
  def initialize(@flags : Array(String))
  end

  define_flags beta, dark_mode      # beta? と dark_mode? メソッドが生成される
end

f = Feature.new(["beta"])
p f.beta?, f.dark_mode?             # true / false
```

`{{ }}` の中に式を、`{% %}` の中に制御構文を書きます。リフレクションを実行時ではなくコンパイル時に済ませるので、実行速度を落とさずに柔軟なコードが書けます。

### ライブラリと shards

`require` でファイルやライブラリを読み込みます。外部ライブラリ（shard）は `shard.yml` に書いて `shards install` で取得します。

```yaml
# shard.yml
name: my_app
version: 0.1.0

dependencies:
  kemal:
    github: kemalcr/kemal

targets:
  my_app:
    main: src/my_app.cr

crystal: ">= 1.0.0"
```

```crystal
# src/my_app.cr
require "kemal"                    # shards install で lib/ に入ったライブラリ
require "./greeter"                # 同じディレクトリの greeter.cr

get "/" do
  Greeter.hello("Kemal")
end

Kemal.run
```

```crystal
# src/greeter.cr
module Greeter
  def self.hello(name)
    "Hello, #{name}"
  end
end
```

```sh
shards install          # 依存を取得して shard.lock を作る
crystal run src/my_app.cr
shards build --release  # bin/my_app を作る
```

### よく使う標準ライブラリ

```crystal
require "json"

# JSON
data = JSON.parse(%({"tools": ["crystal", "kemal"], "stars": 5}))
p data["tools"][0].as_s                       # "crystal"
p({name: "Ann", tags: ["a"]}.to_json)         # "{\"name\":\"Ann\",\"tags\":[\"a\"]}"

struct User
  include JSON::Serializable                  # 型付きで JSON と相互変換
  getter name : String
  getter age : Int32
end
user = User.from_json(%({"name": "Bob", "age": 30}))
p user.age                                    # 30

# 日付
t = Time.local(2026, 4, 1, 9, 30)
puts t.to_s("%Y年%m月%d日 %H:%M")              # 2026年04月01日 09:30
puts((t + 1.day).to_s("%m/%d"))               # 04/02

# 正規表現
if m = "2026-04-01".match(/(\d+)-(\d+)-(\d+)/)
  p m[1]                                      # "2026"
end
p "v1.2.30".scan(/\d+/).map(&.[0])            # ["1", "2", "30"]

# ファイル
path = File.tempname("stacklas", ".txt")
File.write(path, "1行目\n2行目\n")
p File.read_lines(path).size                  # 2
File.delete(path)
```

このほか `HTTP::Client` / `HTTP::Server`（HTTP 通信）、`OptionParser`（コマンドライン引数）、`Process`（外部コマンド）、`YAML` なども標準で入っています。

### 練習問題

文章中の単語の出現回数を数え、多い順（同数なら単語の辞書順）に上位 3 件を `{単語, 回数}` のタプルの配列で返すメソッド `top_words(text)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```crystal
def top_words(text : String, n = 3) : Array(Tuple(String, Int32))
  text.downcase
    .scan(/[a-z']+/)
    .map(&.[0])                                 # 一致した文字列だけにする
    .tally                                      # Hash(String, Int32)
    .to_a
    .sort_by { |(word, count)| {-count, word} } # 回数の多い順、同数なら辞書順
    .first(n)
end

top_words("The cat and the hat. The END and the start").each do |(word, count)|
  puts "#{word} #{count}"
end
# the 4
# and 2
# cat 1
```

`scan` は一致ごとに `Regex::MatchData` を返すので、`map(&.[0])` で一致した文字列の配列にしています。`sort_by` のブロックでタプル `{-count, word}` を返すと、タプルは先頭の要素から順に比較されるので「回数の降順、同数なら単語の昇順」になります。

</details>
