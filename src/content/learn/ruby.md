---
intro: Ruby の基本文法を、手を動かしながら上から順に読めるようにまとめています。コードはそのまま .rb ファイルに貼って ruby コマンドで実行できます。
requires: Ruby 3.4 以降（ブロック引数 it と、3.4 で変わったハッシュの表示形式を前提にしているため。最新の安定版は 4.0 系）
playground: https://try.ruby-lang.org/
resources:
  - { label: Ruby ドキュメント（公式・日本語）, url: https://www.ruby-lang.org/ja/documentation/ }
  - { label: 20分ではじめるRuby, url: https://www.ruby-lang.org/ja/documentation/quickstart/ }
  - { label: Ruby リファレンスマニュアル（るりま）, url: https://docs.ruby-lang.org/ja/latest/doc/index.html }
  - { label: RubyGems.org, url: https://rubygems.org/ }
---

### はじめの一歩

`hello.rb` を作って実行します。`puts` は値を表示して改行し、`p` はデバッグ向けに `inspect` した形（文字列なら引用符付き）で表示します。

```ruby
puts "Hello, World!"
name = "Rubyist"
puts "こんにちは、#{name} さん"
p name   # "Rubyist"
```

```sh
ruby hello.rb        # ファイルを実行
ruby -e 'puts 1 + 2' # 1 行だけ実行
irb                  # 対話モード（式を打つとすぐ結果が出る）
```

文末の `;` は不要で、ブロックは `do ... end` や `{ ... }`、`if ... end` のように `end` で閉じます。インデントはスペース 2 つが慣習です。

### 変数とオブジェクト

型宣言は不要です。Ruby では数値も `nil` も含めて**すべてがオブジェクト**で、メソッドを呼べます。値が「ない」ことは `nil` で表し、条件式で偽になるのは `false` と `nil` だけです（`0` や `""` は真）。

```ruby
count = 3            # Integer（桁数の上限なし）
price = 1.5          # Float
title = "Stacklas"   # String
ok = true            # true / false
nothing = nil        # 値がない
MAX_SIZE = 100       # 大文字で始まる名前は定数

p count.class, nothing.class   # Integer と NilClass（1 行ずつ表示）
p 7 / 2, 7.0 / 2, 7 % 2, 2**10 # 3, 3.5, 1, 1024
p 3.times.to_a                 # [0, 1, 2]（数値にもメソッドがある）
p "42".to_i + 1, 42.to_s + "!" # 43, "42!"
p nothing.nil?, 0 ? "真" : "偽" # true, "真"
```

`:name` のようにコロンで始まる値は**シンボル**です。同じ名前なら常に同じオブジェクトになる軽い識別子で、ハッシュのキーやオプション名によく使います。

```ruby
status = :active
p status, status.to_s, "done".to_sym  # :active, "active", :done
p :ok.equal?(:ok)                     # true（同じオブジェクト）
```

メソッド名の末尾の `?` は真偽値を返すもの、`!` は自分自身を書き換えるなど「注意が必要な版」を表す慣習です。

### 文字列と式展開

ダブルクォートの中では `#{...}` で式を埋め込めます。シングルクォートでは展開されません。

```ruby
lang = "ruby"
puts "#{lang.upcase} は #{lang.length} 文字"  # RUBY は 4 文字
puts '#{lang} はそのまま'                     # #{lang} はそのまま
puts format("%.2f|%5d|%s", 3.14159, 42, :ok)  # 3.14|   42|ok

s = "  a,b,c  "
p s.strip.split(",")                 # ["a", "b", "c"]
p %w[x y z].join("-")                # "x-y-z"（%w[] は文字列の配列）
p lang.include?("ub"), lang.start_with?("ru")  # true, true
p lang.sub("r", "R"), lang * 2       # "Ruby", "rubyruby"
p lang[0], lang[-1], lang[1..2]      # "r", "y", "ub"

word = +"go"                         # + で変更可能な文字列にする
word << "lang"                       # 末尾に追加（その場で書き換え）
p word, "日本語".length              # "golang", 3（文字数を数える）

text = <<~EOS
  ヒアドキュメントは
  複数行をそのまま書けます
EOS
puts text
```

### 条件分岐

`if` は値を返す式です。否定条件には `unless`、短い処理には後置 `if` が使えます。

```ruby
score = 72
grade =
  if score >= 80 then "A"
  elsif score >= 60 then "B"
  else "C"
  end
puts grade                                   # B

puts "合格" if score >= 60                   # 後置 if
puts "要復習" unless score >= 80             # unless は if not と同じ
label = score >= 60 ? "合格" : "不合格"      # 三項演算子

result =
  case score                                 # === で比較する
  when 90.. then "優"
  when 70...90 then "良"
  when Integer then "可"
  else "?"
  end
puts result                                  # 良
```

`case ... in` はパターンマッチです。配列やハッシュの形で分岐し、値を取り出せます。

```ruby
def describe(cmd)
  case cmd
  in ["go", String => direction]
    "#{direction} へ移動"
  in ["quit" | "exit"]
    "終了"
  in {type: :user, name:}           # name キーの値を変数 name に取り出す
    "ユーザー #{name}"
  else
    "不明なコマンド"
  end
end

puts describe(["go", "north"])            # north へ移動
puts describe(["exit"])                   # 終了
puts describe({type: :user, name: "Ann"}) # ユーザー Ann

config = {db: {user: "admin", port: 5432}}
config => {db: {port:}}                   # 1 行パターンマッチで分解
p port                                    # 5432
```

### ループと繰り返し

Ruby では `for` よりも、コレクションのメソッドにブロックを渡す書き方が主流です。

```ruby
3.times { |i| print i, " " }          # 0 1 2
puts
1.upto(3) { |i| print i, " " }        # 1 2 3
puts

%w[apple banana].each_with_index do |fruit, i|
  puts "#{i}: #{fruit}"
end

n = 0
while n < 3
  n += 1
end

[1, 2, 3, 4, 5, 6].each do |x|
  next if x.odd?    # 次の繰り返しへ（continue に相当）
  break if x > 4    # ループを抜ける
  print x, " "      # 2 4
end
puts
```

### メソッドと引数

最後に評価した式が戻り値になるので、`return` は途中で抜けるときだけ使います。引数にはデフォルト値とキーワード引数が使えます。

```ruby
def greet(name, greeting = "こんにちは")
  "#{greeting}、#{name}"
end

puts greet("Matz")            # こんにちは、Matz
puts greet("Matz", "やあ")    # やあ、Matz

def total(*nums, digits: 0, verbose: false)  # *nums は可変長、digits: はキーワード引数
  sum = nums.sum
  puts "合計を計算" if verbose
  sum.round(digits)
end

p total(1.25, 2.5, digits: 1)  # 3.8
p total(1, 2, 3)               # 6

def tag(name, **attrs)         # 任意のキーワード引数をハッシュで受け取る
  "<#{name} #{attrs.map { |k, v| "#{k}=\"#{v}\"" }.join(" ")}>"
end
puts tag(:a, href: "/", class: "link")  # <a href="/" class="link">

def square(x) = x * x          # 1 行で書けるエンドレスメソッド定義
p square(7)                    # 49
```

呼び出しの `()` は省略できます（`puts greet "Matz"` も可）。ただし引数が複雑なときは付けたほうが読みやすくなります。

### ブロック・Proc・lambda

メソッドには `do ... end` か `{ ... }` で**ブロック**（コードのかたまり）を渡せます。メソッドの中から `yield` でブロックを呼び出します。

```ruby
def twice
  yield 1
  yield 2
end
twice { |n| puts "#{n} 回目" }   # 1 回目 / 2 回目

def with_timing(label)
  start = Time.now
  result = yield                  # ブロックの戻り値を受け取る
  puts "#{label}: #{(Time.now - start).round(2)} 秒"
  result
end
with_timing("計算") { (1..100_000).sum }

def run(&block)                   # & でブロックを Proc オブジェクトとして受け取る
  block.call(10)
end
p run { |x| x + 1 }               # 11
```

ブロックを変数に入れて持ち回るときは Proc か lambda にします。lambda は引数の数を厳密にチェックし、`return` がメソッドのように振る舞います。

```ruby
add = ->(a, b) { a + b }          # lambda の短縮記法
p add.call(1, 2), add.(3, 4)      # 3, 7

shout = proc { |s| s.upcase + "!" }
p %w[hi yo].map(&shout)           # ["HI!", "YO!"]
p %w[a b].map(&:upcase)           # ["A", "B"]（&:メソッド名 はよく使う省略形）

p add.lambda?, shout.lambda?      # true, false
```

### 配列とハッシュ

```ruby
nums = [3, 1, 2]
nums << 5                         # 末尾に追加（push と同じ）
p nums.sort, nums.max, nums.sum   # [1, 2, 3, 5], 5, 11
p nums.first, nums.last(2)        # 3, [2, 5]
p nums.include?(2), nums.size     # true, 4

first, *rest = [1, 2, 3, 4]       # 分割代入
p first, rest                     # 1, [2, 3, 4]

user = {name: "Ann", age: 20}     # キーがシンボルのハッシュ
user[:email] = "ann@example.com"
p user[:name], user[:phone]       # "Ann", nil（ないキーは nil）
p user.fetch(:phone, "未登録")    # "未登録"
user.each { |key, value| puts "#{key}=#{value}" }
p user.keys                       # [:name, :age, :email]

scores = {"math" => 80}           # 文字列キーは => で書く
p scores                          # {"math" => 80}
p user.slice(:name, :age)         # {name: "Ann", age: 20}
```

### Enumerable で集計する

配列やハッシュ、範囲は `Enumerable` モジュールのメソッドを共有しています。ループを書く代わりにメソッドをつなげるのが Ruby らしい書き方です。

```ruby
nums = [1, 2, 3, 4, 5, 6]
p nums.map { |n| n * n }                # [1, 4, 9, 16, 25, 36]
p nums.select(&:even?)                  # [2, 4, 6]
p nums.reject(&:even?)                  # [1, 3, 5]
p nums.find { |n| n > 3 }               # 4
p nums.reduce(0) { |acc, n| acc + n }   # 21
p nums.sum { |n| n * 2 }                # 42
p nums.partition(&:odd?)                # [[1, 3, 5], [2, 4, 6]]
p nums.each_slice(2).to_a               # [[1, 2], [3, 4], [5, 6]]
p nums.any? { |n| n > 5 }, nums.all?(Integer)  # true, true

words = %w[apple avocado banana cherry]
p words.group_by { |w| w[0] }   # {"a" => ["apple", "avocado"], "b" => ["banana"], "c" => ["cherry"]}
p words.map(&:size).tally       # {5 => 1, 7 => 1, 6 => 2}（要素ごとの個数）
p words.sort_by { |w| [-w.size, w] }  # ["avocado", "banana", "cherry", "apple"]
p words.each_with_object({}) { |w, h| h[w] = w.size }.max_by { |_, v| v }  # ["avocado", 7]
p words.map { it.capitalize }   # ["Apple", "Avocado", "Banana", "Cherry"]（it は Ruby 3.4 以降）
```

### 範囲（Range）

`1..5` は 5 を含み、`1...5` は 5 を含みません。終わりを省略すると無限の範囲になります。

```ruby
p (1..5).to_a           # [1, 2, 3, 4, 5]
p (1...5).to_a          # [1, 2, 3, 4]
p ("a".."e").to_a.join  # "abcde"
p (1..10).step(3).to_a  # [1, 4, 7, 10]
p (1..10).include?(5)   # true

arr = %w[a b c d e]
p arr[1..], arr[..1]    # ["b", "c", "d", "e"], ["a", "b"]

p (1..).lazy.map { |n| n * n }.select(&:even?).first(3)  # [4, 16, 36]
```

### クラスとモジュール

`attr_accessor` で読み書き用のメソッドが自動で作られます。`initialize` がコンストラクタで、インスタンス変数は `@` で始めます。

```ruby
class Counter
  attr_reader :value            # 読み取り用メソッド value を定義

  def initialize(start = 0)
    @value = start
  end

  def increment(step = 1)
    @value += step
    self                        # 自分を返すとメソッドをつなげられる
  end

  def to_s = "Counter(#{@value})"
end

c = Counter.new.increment.increment(5)
puts c        # Counter(6)

class Tool
  attr_accessor :name, :stars

  def initialize(name, stars: 0)
    @name = name
    @stars = stars
  end

  def popular? = stars >= 10_000
end

class Library < Tool            # 継承
  def initialize(name, **opts)
    super                       # 親の initialize に同じ引数を渡す
    @kind = :gem
  end

  def to_s = "#{name} (#{@kind}) ★#{stars}"
end

g = Library.new("rails", stars: 56_000)
g.stars += 1                    # attr_accessor のおかげで代入できる
puts g, g.popular?              # rails (gem) ★56001 / true
```

値をまとめるだけなら `Data.define` で不変の値オブジェクトが作れます。

```ruby
Point = Data.define(:x, :y) do
  def +(other) = with(x: x + other.x, y: y + other.y)
end

a = Point.new(x: 1, y: 2)
p a + Point.new(3, 4)           # #<data Point x=4, y=6>
p a == Point.new(x: 1, y: 2)    # true（中身で比較）
```

**モジュール**はメソッドの詰め合わせで、`include` でクラスに混ぜ込めます（ミックスイン）。`Comparable` を include して `<=>` を定義するだけで、`<` や `between?` などが使えるようになります。

```ruby
module Greetable
  def greet = "こんにちは、#{name} です"
end

class Version
  include Comparable
  include Greetable
  attr_reader :parts

  def initialize(str) = @parts = str.split(".").map(&:to_i)
  def name = parts.join(".")
  def <=>(other) = parts <=> other.parts
end

v1, v2 = Version.new("3.4.1"), Version.new("3.10.0")
p v1 < v2                          # true（文字列比較なら false になる）
p [v2, v1].min.name                # "3.4.1"
puts v1.greet                      # こんにちは、3.4.1 です
p Version.ancestors.take(3)        # [Version, Greetable, Comparable]
```

### 例外処理

`begin ... rescue ... ensure ... end` で例外を扱います。メソッド全体を囲むときは `begin` を省略できます。

```ruby
class PortError < StandardError; end   # 独自の例外

def parse_port(text)
  port = Integer(text)                 # 数値でなければ ArgumentError
  raise PortError, "範囲外のポート番号: #{port}" unless (1..65_535).cover?(port)
  port
rescue ArgumentError
  raise PortError, "数値ではありません: #{text.inspect}"
end

begin
  parse_port("http")
rescue PortError => e
  puts "エラー: #{e.message}"         # エラー: 数値ではありません: "http"
else
  puts "成功したときだけ実行"
ensure
  puts "必ず実行"
end

p parse_port("8080")                   # 8080

attempts = 0
begin
  attempts += 1
  raise "一時的な失敗" if attempts < 3
  puts "#{attempts} 回目で成功"         # 3 回目で成功
rescue RuntimeError
  retry                                # begin からやり直す
end
```

`rescue` で例外クラスを書かなかった場合は `StandardError` とその子孫だけを捕まえます。

### ファイルと JSON

`File.open` にブロックを渡すと、ブロックを抜けるときに自動でファイルが閉じられます。

```ruby
require "json"
require "fileutils"

FileUtils.mkdir_p("data")
path = File.join("data", "tools.json")

File.write(path, JSON.pretty_generate({tools: ["rails", "rspec"]}))
data = JSON.parse(File.read(path), symbolize_names: true)
p data[:tools]                     # ["rails", "rspec"]

File.open(path) do |f|             # 1 行ずつ読む
  f.each_line { |line| puts line.chomp }
end

File.open("data/log.txt", "a") { |f| f.puts "追記した行" }
p File.exist?(path), File.basename(path, ".json")  # true, "tools"

Dir.glob("data/*").sort.each do |file|       # ファイル一覧
  puts "#{file} #{File.size(file)}"
end

p({name: "Ann", tags: ["a"]}.to_json)        # "{\"name\":\"Ann\",\"tags\":[\"a\"]}"
```

### gem と Bundler

外部ライブラリは **gem** と呼ばれ、`gem install` で入れられます。プロジェクトでは `Gemfile` に依存関係を書き、Bundler でバージョンをそろえるのが定番です。

```ruby
# Gemfile
source "https://rubygems.org"

gem "rack", "~> 3.1"          # 3.1 以上 4.0 未満
gem "rspec", group: :test
```

```sh
bundle init            # 空の Gemfile を作る
bundle add faraday     # Gemfile に追記してインストール
bundle install         # Gemfile.lock どおりにインストール
bundle exec ruby app.rb  # Gemfile の gem だけを読み込んで実行
```

`Gemfile.lock` には実際に入ったバージョンが記録されるので、アプリではリポジトリにコミットします。スクリプトの中では `require "faraday"` のように読み込みます。

### よく使う標準ライブラリ

```ruby
require "set"
require "time"
require "securerandom"

tags = Set[:web, :cli, :web]
p tags.size, tags.include?(:cli)        # 2, true

t = Time.parse("2026-04-01 09:30:00")
puts t.strftime("%Y年%m月%d日 %H:%M")    # 2026年04月01日 09:30
puts (t + 60 * 60 * 24).strftime("%m/%d")  # 04/02（Time 同士の足し算は秒単位）

p SecureRandom.hex(4).size              # 8
p "v1.2.30".scan(/\d+/)                 # ["1", "2", "30"]
p "2026-04-01".match(/(\d+)-(\d+)-(\d+)/).captures  # ["2026", "04", "01"]
p [3, 1, 2].sort.reverse, [1, [2, [3]]].flatten     # [3, 2, 1], [1, 2, 3]
p 1234567.digits.sum, 1234567.to_s.reverse.scan(/\d{1,3}/).join(",").reverse  # 28, "1,234,567"
p ENV.fetch("HOME", "なし").empty?      # false
```

この他にも `open3`（外部コマンド実行）、`net/http`（HTTP 通信）、`optparse`（コマンドライン引数）、`erb`（テンプレート）などが標準で使えます。

### 練習問題

文章中の単語の出現回数を数え、多い順に上位 3 件を `[単語, 回数]` の配列で返すメソッド `top_words(text)` を書いてみましょう。大文字・小文字は区別しません。

<details>
<summary>解答例</summary>

```ruby
def top_words(text, n = 3)
  text.downcase
      .scan(/[a-z']+/)
      .tally                                # {"the" => 4, "cat" => 1, ...}
      .sort_by { |word, count| [-count, word] }  # 回数の多い順、同数なら辞書順
      .first(n)
end

p top_words("The cat and the hat. The END and the start")
# [["the", 4], ["and", 2], ["cat", 1]]
```

`tally` は要素ごとの個数をハッシュにまとめます。ハッシュに `sort_by` を使うと `[キー, 値]` の配列として並べ替えられるので、配列 `[-count, word]` をキーにすると「回数の降順、同数なら単語の昇順」になります。順序を気にしないなら `.max_by(n) { |_, count| count }` でも書けます。

</details>
