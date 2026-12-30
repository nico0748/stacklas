---
can:
  - { text: プログラマーでない人も直せる、専用の言葉で書いた設定ファイルを作れる, see: 明細の分類ルールを読める言葉で書く }
  - { text: git などのコマンドの出力を読み、文書を組み立てる作業を自動化できる, see: コミットの一覧から変更履歴を作る }
  - { text: 雛形も変換の手順も 1 つのファイルに収めた、自分用のサイト生成ツールを作れる, see: Markdown の記事から HTML のサイトを作る }
  - { text: 表と関連と検査を数行で宣言し、データベースを使う Web アプリを立ち上げられる, see: Rails 8 で貸出の一覧と登録を作る }
  - { text: 既存のクラスのメソッドに、元のコードを触らずに記録やキャッシュを挟める, see: prepend で既存のメソッドを包む }
checked: Ruby 4.0.9 で実行。Rails 8.1.4、Sinatra 4.2、RSpec 3.13、Sidekiq 8.1（Redis 7.0）
---

## この言語ならではの書き方

### クラスの本体は上から実行されるコード

> `attr_reader` のような「宣言」を、自分でも作れるようになる。

```ruby
class Plan
  LIMITS = {free: 3, team: 50}
  LIMITS.each do |name, max|                 # クラスの中でループが動く
    define_method(:"#{name}?") { @kind == name }
    define_method(:"#{name}_limit") { max }
  end

  def self.once(name)                        # 結果を覚えておく、自作の「宣言」
    original = instance_method(name)
    ivar = :"@#{name}"
    define_method(name) do
      instance_variable_get(ivar) || instance_variable_set(ivar, original.bind_call(self))
    end
  end

  def initialize(kind) = @kind = kind

  once def report
    puts "集計中…"
    "#{@kind} の利用状況"
  end

  private def token = "abc"
end

plan = Plan.new(:team)
p plan.team?, plan.free?, plan.team_limit    # true, false, 50
puts plan.report, plan.report
# 集計中…
# team の利用状況
# team の利用状況
```

`class … end` の間は、`self` がそのクラスになっているだけの普通のコードです。`attr_reader :name` も `private` も構文ではなく、`self` に対するメソッド呼び出しで、かっこを省いてあります。`def` は定義したメソッドの名前（`:report`）を返す式なので、`once def report` や `private def token` と前に重ねられます。

[Rails](/entries/rails/) の `has_many :loans` や `validates :title` も、クラスの本体で呼ばれるメソッドです。`define_method` で作ったメソッドは、ソースを `def team?` で検索しても見つかりません。数が少ないときや名前が決まっているときは `def` で書きます。

### ブロックの中の return・next・break

> 探し物が見つかった時点で、ブロックの中からメソッドごと抜ける。

```ruby
def first_error(lines)
  lines.each_with_index do |line, i|
    next if line.empty?                      # この 1 回だけを終える
    return "#{i + 1} 行目: #{line}" if line.start_with?("ERROR")   # first_error を抜ける
  end
  "エラーなし"
end

puts first_error(["ok", "", "ERROR timeout"])   # 3 行目: ERROR timeout
puts first_error(["ok"])                        # エラーなし
p [3, 8, 5].each { |n| break n * 10 if n > 4 }  # 80（each の戻り値になる）
```

ブロックは関数ではなく、書いた場所のメソッドの一部として動きます。そのため `return` は外側のメソッドを終え、`next` はブロックだけを、`break` は `each` などの呼び出しを終えます。JavaScript の `forEach` に渡した関数では、`return` しても次の要素に進むだけです。

ブロックを受け取る側では、`yield` から戻ってこないことがあります。

```ruby
def transaction
  puts "BEGIN"
  result = yield
  puts "COMMIT"
  result
end

def save(name)
  transaction do
    return :skip if name.empty?
    name.upcase
  end
end

p save("ann")   # BEGIN、COMMIT、"ANN"
p save("")      # BEGIN、:skip（COMMIT が出ない）
```

`return` は `transaction` の残りも飛ばします。後片付けのように必ず動かす処理は `ensure` に置き、ブロックだけを終えたいときは `next :skip` と書きます。lambda の中の `return` は、その lambda だけを終えます。

### when と grep が使う === を自作する

> 正規表現、範囲、クラス、ラムダ、自作のオブジェクトを、同じ `when` に並べる。

```ruby
class Port
  def initialize(*numbers) = @numbers = numbers
  def ===(request) = @numbers.include?(request[:port])
end
LOCAL = ->(request) { request[:ip].start_with?("10.") }

def route(request)
  case request
  when Port.new(22, 3389) then "拒否"
  when LOCAL              then "社内"
  else "公開"
  end
end

puts route({ip: "10.0.0.5", port: 22}), route({ip: "10.0.0.5", port: 443})  # 拒否、社内

items = ["v1.2", :latest, 3, nil, "main", 12]
p items.grep(String)                    # ["v1.2", "main"]
p items.grep(1..5)                      # [3]
p items.grep(/\Av(\d+)/) { $1.to_i }    # [1]
p items.all?(String), items.any?(/main/)  # false, true
```

`when 条件` は `条件 === 値` を呼びます。`===` は「等しい」ではなく「この条件に当てはまるか」を表すメソッドで、クラスなら種類、範囲なら内側か、正規表現なら一致、ラムダなら呼んだ結果で答えます。`grep`、`all?`、`any?` に渡す条件も `===` で調べます。

左右を入れ替えると結果が変わります。

```ruby
p String === "a", "a" === String, String === String   # true, false, false

type = "a".class
puts(case type when String then "文字列" else "一致しない" end)   # 一致しない
```

`String === String` が `false` なのは、`String` 自身は文字列ではなくクラスだからです。クラスを `case` に渡さず、値そのものを渡します。

### 組み込みクラスへの追加と refine

> `1200.yen` のように、数値や文字列に自分の仕事の言葉を足す。

```ruby
class Integer
  def percent_of(total) = (self * 100.0 / total).round(1)
end
p 3.percent_of(8)       # 37.5

module Yen
  refine Integer do
    def yen = "#{digits.each_slice(3).map(&:join).join(",").reverse} 円"
  end
end

begin
  1200.yen
rescue NoMethodError => e
  puts e.message        # undefined method 'yen' for an instance of Integer
end

using Yen               # この行から、このファイルの終わりまで有効
puts 1234567.yen        # 1,234,567 円
p [980, 1200].map(&:yen)  # ["980 円", "1,200 円"]
```

Ruby のクラスは、定義したあとでも、組み込みのものでも、もう一度 `class` で開いてメソッドを足せます。Rails の `3.days.ago` は、この方法で `Integer` に足されたメソッドです。

開いたクラスの変更はプログラム全体に効き、ほかの gem が同じ名前を使っていれば、後から読んだほうが黙って勝ちます。`refine` で書いたものは、`using` と書いたファイルの中だけで有効です。ライブラリから組み込みのクラスに足すときは `refine` を選び、アプリ全体で共有する言葉だけを `class Integer` で足します。

### Hash.new に渡すブロック

> 初めて出てきたキーの値を、その場で作って入れておく。

```ruby
words = %w[ruby rails rake sinatra sidekiq]

index = Hash.new { |hash, key| hash[key] = [] }
words.each { |w| index[w[0]] << w }
p index   # {"r" => ["ruby", "rails", "rake"], "s" => ["sinatra", "sidekiq"]}

tree = Hash.new { |hash, key| hash[key] = Hash.new(&hash.default_proc) }
tree["app"]["models"]["user.rb"] = 120
p tree    # {"app" => {"models" => {"user.rb" => 120}}}

shared = Hash.new([])                  # ブロックではなく値を渡すと
words.each { |w| shared[w[0]] << w }
p shared, shared["x"]                  # {}, ["ruby", "rails", "rake", "sinatra", "sidekiq"]
```

ブロックは、ないキーを読んだときに呼ばれます。中で `hash[key] =` と代入しているので、2 回目からは入っている値が返ります。計算に時間のかかる結果を覚えておく入れ物にもなります。

`Hash.new([])` は、どのキーにも同じ 1 つの配列を返し、ハッシュには何も入れません。`<<` がその配列を書き換えるため、`shared` は空のまま、知らないキー `"x"` から全部の単語が出てきます。書き換えない `Hash.new(0)` なら問題は起きません。ブロック付きのハッシュは読むだけでキーが増えるので、あるかどうかは `key?` で調べます。

### メソッドをつないで変換の道筋を作る

> 小さな変換を `>>` でつなぎ、1 つの部品として `map` に渡す。

```ruby
add_tax  = ->(rate, yen) { (yen * (1 + rate)).round }.curry
to_price = :strip.to_proc >> method(:Integer) >> add_tax[0.1]

p [" 1200 ", "300"].map(&to_price)          # [1320, 330]

prices = {"本" => 1200, "ペン" => 300}
p %w[ペン 本].map(&prices)                  # [300, 1200]
p [1, 5, 9].select(&(..5).method(:cover?))  # [1, 5]

[3, 1, 2]
  .tap { puts "元: #{it}" }                 # 元: [3, 1, 2]
  .sort
  .then { puts "最小は #{it.first}" }       # 最小は 1
```

`&` は、右の値の `to_proc` を呼んでブロックとして渡す記号です。シンボルは「その名前のメソッドを呼ぶ」、ハッシュは「キーで引く」処理に変わります。`method(:Integer)` は、メソッドを呼ばずに物として取り出します。`>>` は左から右へつなぎ、`curry` した lambda は引数を 1 つずつ受け取ります。

`tap` はブロックを動かしてから元の値を返すので、つないだ途中をのぞくのに使えます。`then` はブロックの結果を返します。`map` の中身が 1 行で書けるなら、`>>` より `map { Integer(it.strip) }` のほうが読みやすく、`>>` は同じ組み合わせを何度も使うときに向きます。

## 一歩進んだ記法

### method_missing で HTML を書く

> 定義していない `ul` や `li` を呼べるようにして、タグをそのまま Ruby で書く。

```ruby
require "cgi/escape"

class Html
  TAGS = %i[ul li a p h1]
  def self.build(&block) = new.tap { it.instance_eval(&block) }.to_s
  def initialize = @out = +""
  def to_s = @out

  def method_missing(tag, text = nil, **attrs, &block)
    return super unless TAGS.include?(tag)
    @out << "<#{tag}#{attrs.map { |k, v| %( #{k}="#{CGI.escapeHTML(v.to_s)}") }.join}>"
    text ? @out << CGI.escapeHTML(text) : instance_eval(&block)
    @out << "</#{tag}>"
  end
  def respond_to_missing?(name, include_private = false) = TAGS.include?(name) || super
end

links = {"Rails" => "/rails", "R&D" => "/rd"}
puts Html.build {
  h1 "リンク集"
  ul { links.each { |name, url| li { a name, href: url } } }
}
# <h1>リンク集</h1><ul><li><a href="/rails">Rails</a></li><li><a href="/rd">R&amp;D</a></li></ul>

begin
  Html.build { tabel "x" }
rescue NoMethodError => e
  puts e.message   # undefined method 'tabel' for an instance of Html
end
```

見つからないメソッドの呼び出しは、名前と引数付きで `method_missing` に届きます。`instance_eval` は、ブロックの中の `self` を差し替えて実行します。この 2 つで、`h1 "リンク集"` が `Html` のメソッド呼び出しになります。扱わない名前を `super` に渡さないと、書き間違いがエラーにならず、そのまま `<tabel>` になります。

ブロックの中では `self` が替わるため、呼び出した側の `@title` は読めず、`nil` になります。`links` のようなローカル変数は読めるので、必要な値はローカル変数に入れてから使います。名前が前もって分かっている `TAGS` のような場合は、`define_method` で作っておくほうが速く、`method_missing` は名前を予想できないときに使います。

### prepend で既存のメソッドを包む

> ライブラリのクラスの前に割り込み、時間の計測やキャッシュを足す。

```ruby
class Store                       # 書き換えられない、ほかの人のクラスだとします
  def fetch(key)
    sleep 0.05
    "値:#{key}"
  end
end

module Cached
  def fetch(key) = (@cache ||= {})[key] ||= super
end

module Logged
  def fetch(key)
    puts "取得: #{key}"
    super                         # 次の fetch へ、同じ引数のまま進む
  end
end

Store.prepend(Cached, Logged)
p Store.ancestors.first(3)        # [Cached, Logged, Store]

store = Store.new
2.times { p store.fetch("a") }
# 取得: a
# "値:a"
# "値:a"（2 回目は Cached が答え、Logged まで進まない）
```

Ruby は `ancestors` の順にメソッドを探し、`super` は「並びの次にある同じ名前のメソッド」を呼びます。`include` したモジュールはクラスの後ろに入るので、クラスに同じ名前があると使われません。`prepend` はクラスの前に入るため、元の `fetch` より先に呼ばれます。

昔のコードには、`alias_method :old_fetch, :fetch` で元のメソッドに別名を付けてから上書きする方法が出てきます。2 か所で同じ別名を使うと無限ループになるので、今は `prepend` にします。1 つのオブジェクトだけに足すなら `store.extend(Logged)` です。

### Enumerator で外から 1 つずつ取り出す

> 整列済みの 2 つの並びを、全部は読み込まずに 1 本へ合わせる。

```ruby
a = %w[ant bee dog].each
b = %w[bat cat elk].each

merged = Enumerator.new do |out|
  loop { out << (a.peek <= b.peek ? a.next : b.next) }   # どちらかが尽きたら loop が終わる
  loop { out << a.next }
  loop { out << b.next }
end
p merged.first(4)   # ["ant", "bat", "bee", "cat"]
```

`each` にブロックを渡さないと、`Enumerator` が返ります。`next` で 1 つ取り出し、`peek` で進めずにのぞけるので、2 つの並びを交互に読めます。尽きたときに `next` が出す `StopIteration` は、`loop` が受け止めてループを終えます。

自分のメソッドも、ブロックがないときに `enum_for` を返せば、`map` や `lazy` をつなげます。

```ruby
PAGES = [%w[rails rake], %w[rspec rubocop], %w[sinatra]]

def each_gem
  return enum_for(:each_gem) unless block_given?
  PAGES.each_with_index do |page, i|
    puts "GET ?page=#{i}"                    # 本来はここで通信する
    page.each { |name| yield name }
  end
end

p each_gem.lazy.select { it.start_with?("r") }.map(&:upcase).first(3)
# GET ?page=0
# GET ?page=1
# ["RAILS", "RAKE", "RSPEC"]
```

3 件そろった時点で止まるため、3 ページ目は取りに行きません。`lazy` を外すと、`select` が全ページを読み終えてから `map` に進みます。

### 自作クラスを in で分解する

> 注文の合計や中身の形で処理を分け、必要な値をその場で取り出す。

```ruby
Order = Data.define(:status, :items) do
  def total = items.sum { it[:price] }
  def deconstruct_keys(_keys) = to_h.merge(total:)     # in {…} に見せる項目
end

def shipping(order)
  case order
  in {status: :canceled}                     then "発送しない"
  in {items: [*, {cold: true, name:}, *]}    then "#{name} があるので冷蔵便"
  in {total: 5000.. => total}                then "送料無料（#{total} 円）"
  in {items: [{price:}]} if price < 300      then "メール便"
  else "通常便"
  end
end

puts shipping(Order.new(:paid, [{name: "本", price: 1200}, {name: "アイス", price: 300, cold: true}]))
puts shipping(Order.new(:paid, [{name: "机", price: 9800}]))
puts shipping(Order.new(:paid, [{name: "ペン", price: 200}]))
# アイス があるので冷蔵便
# 送料無料（9800 円）
# メール便
```

`in {…}` は値の `deconstruct_keys` を、`in […]` は `deconstruct` を呼びます。計算した `total` もここに足せば、本物の項目と同じように条件に書けます。`[*, {cold: true}, *]` は「どこかに 1 つある」という意味で、`5000.. => total` は範囲で調べてから変数に入れます。

パターンに書いた変数名は、比べる相手ではなく代入先です。

```ruby
expected = "paid"

case "canceled"
in ^expected then puts "一致"
else puts "不一致"                          # 不一致
end

case "canceled"
in expected then puts "一致: #{expected}"   # 一致: canceled
end
p expected                                  # "canceled"（書き換わった）
```

今ある変数の値と比べるときは `^` を付けます。付け忘れると何にでも一致し、元の変数まで上書きされます。ハッシュのパターンは書いたキーだけを見るので、余分なキーがあっても一致します。値が 1 つの種類か範囲かだけで分けるなら、`when` で足ります。

### Ractor で複数の CPU コアを使う

> 計算を分担する小さな実行単位を作り、データを受け渡して並列に進める。

Ractor は Ruby 4.0 でも試験的な機能で、使うと警告が出ます。`Ractor::Port` は 4.0 以降です。

```ruby
def primes(range) = range.count { |n| n > 1 && (2..Integer.sqrt(n)).none? { (n % it).zero? } }
RANGES = [1..200_000, 200_001..350_000, 350_001..500_000]

def measure(label)
  start = Process.clock_gettime(Process::CLOCK_MONOTONIC)
  count = yield
  puts "#{label} #{count} 個 #{(Process.clock_gettime(Process::CLOCK_MONOTONIC) - start).round(2)} 秒"
end

measure("順番に") { RANGES.sum { primes(it) } }
measure("Thread") { RANGES.map { |r| Thread.new { primes(r) } }.sum(&:value) }
measure("Ractor") { RANGES.map { |r| Ractor.new(r) { |range| primes(range) } }.sum(&:value) }
# 順番に 41538 個 1.61 秒
# Thread 41538 個 1.7 秒
# Ractor 41538 個 0.82 秒
```

```ruby
port = Ractor::Port.new                      # 途中経過を受け取る口
%w[a b].each { |name| Ractor.new(port, name) { |out, n| out << "#{n}: 完了" } }
p 2.times.map { port.receive }.sort          # ["a: 完了", "b: 完了"]

label = "合計"
begin
  Ractor.new { puts label }
rescue ArgumentError => e
  puts e.message   # can not isolate a Proc because it accesses outer variables (label).
end
```

標準の Ruby（CRuby）には、Ruby のコードを同時に 1 スレッドしか進めないロック（GVL）があります。`Thread` は通信やファイルの待ち時間を重ねるのには使えますが、計算は速くなりません。Ractor は 1 つずつ別のロックを持つので、計算を複数のコアに分けられます。上の時間は、ほかの処理も動いている 4 コアの機械で測った 1 回分です。時間は毎回変わり、機械が混んでいるときは Ractor がいちばん遅い回もありました。

その代わり、書き換えられるデータを共有できません。外側の変数は読めず、必要な値は引数で渡します。渡した値はコピーされます。数値や、中身まで凍結された値はコピーされません。Ractor に対応していない gem もあるため、待ち時間が中心なら `Thread`、計算が中心で安定した方法がほしいなら複数のプロセスに分けます。

## 小さな実装例

### 明細の分類ルールを読める言葉で書く

> カード明細の分け方を別ファイルに書き、費目ごとの合計と予算超過を出す。

CSV の明細を、ルールのファイルに従って費目に分けるコマンドです。先に `rules.rb` を見てください。

```ruby
category "食費", /スーパー|コンビニ/, "ヤオヤ", budget: 5_000
category("外食") { it[:shop].include?("カフェ") && it[:date].saturday? }
category "交通", /\AJR|バス\z/
category "大きな買い物", over(20_000)
```

設定ファイルに見えますが、これも Ruby のコードです。読み込む側を `kakeibo.rb` として保存します。

```ruby
require "csv"
require "date"

class Rules
  def self.load(path) = new.tap { it.instance_eval(File.read(path), path) }
  def initialize = @rules = []

  def category(name, *patterns, budget: nil, &condition)
    @rules << {name:, budget:, tests: [*patterns, *condition]}
  end
  def over(yen) = ->(row) { row[:yen] >= yen }     # ルールの中で使える部品

  def find(row)
    @rules.find { |rule| rule[:tests].any? { |t| t === (t.is_a?(Proc) ? row : row[:shop]) } }
  end
end

rules = Rules.load("rules.rb")
rows = CSV.foreach(ARGV[0], headers: true).map do |r|
  {date: Date.parse(r["日付"]), shop: r["店名"], yen: Integer(r["金額"])}
end

rows.group_by { rules.find(it) }.sort_by { |_, list| -list.sum { it[:yen] } }.each do |rule, list|
  total = list.sum { it[:yen] }
  over = rule&.dig(:budget)&.then { total - it }
  note = " 予算を #{over} 円超過" if over&.positive?
  puts "#{rule ? rule[:name] : "未分類"}: #{total} 円（#{list.size} 件）#{note}"
end
```

次の `card.csv` を渡します。

```text
日付,店名,金額
2026-04-01,駅前スーパー,3200
2026-04-02,JR東日本,1500
2026-04-04,カフェ北,980
2026-04-05,ヤオヤ,2400
2026-04-07,デンキ館,48000
2026-04-08,カフェ北,600
```

```sh
ruby kakeibo.rb card.csv
```

```text
大きな買い物: 48000 円（1 件）
食費: 5600 円（2 件） 予算を 600 円超過
交通: 1500 円（1 件）
外食: 980 円（1 件）
未分類: 600 円（1 件）
```

`instance_eval` はファイルの中身を `Rules` のメソッドの中にいるつもりで実行するので、`category` と書くだけで `@rules` に足されます。Gemfile、Rakefile、Rails のルート定義も同じ作りです。正規表現、文字列、ラムダの違いは `===` に任せてあり、`find` の場合分けはラムダかどうかだけです。`csv` は、Bundler を使うプロジェクトでは Gemfile にも書きます。

`categoly` と書き間違えると、`rules.rb` の行番号付きで `Did you mean?  category` と教えてくれます。ルールは何でもできる Ruby のコードなので、他人から受け取ったファイルをこの方法で読んではいけません。

### コミットの一覧から変更履歴を作る

> git の出力を読み、次の版の番号と、種類ごとの変更点を Markdown にする。

`feat: …` や `fix(api): …` の形（Conventional Commits）で書いたコミットを集めるコマンドです。`changelog.rb` として保存し、リポジトリの中で実行します。

```ruby
Commit = Data.define(:hash, :type, :scope, :breaking, :text)
TITLES = {"feat" => "追加", "fix" => "修正", "perf" => "高速化"}

from = ARGV[0] || `git describe --tags --abbrev=0`.chomp
log = IO.popen(["git", "log", "--format=%h%x09%s", "#{from}..HEAD"], &:readlines)
abort "git log に失敗しました" unless $?.success?

commits = log.filter_map do |line|
  hash, subject = line.chomp.split("\t", 2)
  case subject
  in /\A(?<type>\w+)(?:\((?<scope>[^)]+)\))?(?<bang>!)?: (?<text>.+)/
    Commit.new(hash:, type: $~[:type], scope: $~[:scope], breaking: !!$~[:bang], text: $~[:text])
  else
    warn "読み飛ばし: #{hash} #{subject}"
  end
end

major, minor, patch = from.delete_prefix("v").split(".").map(&:to_i)
version =
  if commits.any?(&:breaking) then [major + 1, 0, 0]
  elsif commits.any? { it.type == "feat" } then [major, minor + 1, 0]
  else [major, minor, patch + 1]
  end

puts "## v#{version.join(".")}（#{Time.now.strftime("%Y-%m-%d")}）"
commits.select { TITLES.key?(it.type) || it.breaking }.group_by(&:type).each do |type, list|
  puts "", "### #{TITLES.fetch(type, type)}", ""
  list.sort_by { [it.breaking ? 0 : 1, it.scope.to_s] }.each do |c|
    puts "- #{"**互換性なし** " if c.breaking}#{"#{c.scope}: " if c.scope}#{c.text} (#{c.hash})"
  end
end
```

`v1.4.2` のタグのあとに 5 つコミットしたリポジトリでの結果です。

```sh
ruby changelog.rb
```

```text
読み飛ばし: 6c5bfa2 wip
## v2.0.0（2026-12-25）

### 追加

- **互換性なし** api: /v1 を廃止 (51cfae0)
- search: 前方一致で探せるようにする (05b0ba1)

### 修正

- 空のタグで落ちる (0d42896)
```

バッククォートで囲むと、コマンドを実行してその出力が文字列になります。終わり方は `$?` に入ります。外から来た値を含むときは、`IO.popen` に配列で渡します。シェルを通らないので、値に `;` や `$( )` が入っていても、ただの文字として扱われます。

`warn` は標準エラーに書いて `nil` を返し、`filter_map` は `nil` を捨てます。この組み合わせで、形の合わないコミットを知らせつつ、結果からは外しています。

### Markdown の記事から HTML のサイトを作る

> `__END__` の下に雛形を置き、記事のページと一覧を書き出す。

`posts/*.md` を読んで `public/` に HTML を作るコマンドです。gem は使いません。`site.rb` として保存します。

```ruby
require "erb"
require "fileutils"

Post = Data.define(:slug, :title, :date, :tags, :body) do
  def self.read(path)
    _, head, body = File.read(path).split(/^---\n/, 3)
    meta = head.lines(chomp: true).to_h { it.split(": ", 2) }.transform_keys(&:to_sym)
    new(slug: File.basename(path, ".md"), body:, **meta, tags: meta.fetch(:tags, "").split)
  end

  def html
    ERB::Util.h(body.strip).split(/\n{2,}/).map { |block|
      block = block.gsub(/`(.+?)`/, '<code>\1</code>')
      block.start_with?("# ") ? "<h2>#{block[2..]}</h2>" : "<p>#{block}</p>"
    }.join("\n")
  end
end

TEMPLATES = DATA.read.split(/^@@ (\w+)\n/).drop(1).each_slice(2).to_h

def render(name, **vars)
  ERB.new(TEMPLATES.fetch(name), trim_mode: "-").result_with_hash(h: ERB::Util.method(:h), **vars)
end

def write(slug, title, body)
  File.write("public/#{slug}.html", render("layout", title:, body:))
end

FileUtils.mkdir_p("public")
posts = Dir["posts/*.md"].map { Post.read(it) }.sort_by(&:date).reverse
posts.each { write(it.slug, it.title, it.html) }
write("index", "記事一覧", render("index", posts:, tags: posts.flat_map(&:tags).tally))
puts "#{posts.size} 件を public/ に書き出しました"

__END__
@@ layout
<!doctype html>
<meta charset="utf-8"><title><%= h.(title) %></title>
<h1><%= h.(title) %></h1>
<%= body %>
@@ index
<ul>
<%- posts.each do |post| -%>
  <li><%= post.date %> <a href="<%= post.slug %>.html"><%= h.(post.title) %></a></li>
<%- end -%>
</ul>
<p><%= tags.map { |tag, count| "#{h.(tag)} (#{count})" }.join(" / ") %></p>
```

次の `posts/rake.md` と、もう 1 つの記事を置いて実行します。

```text
---
title: Rake で画像を縮小
date: 2026-04-01
tags: ruby rake
---
`Rakefile` に手順を書きます。

# 準備

ImageMagick を入れます。
```

```sh
ruby site.rb    # 2 件を public/ に書き出しました
```

できた `public/index.html` の、見出しから下です。

```html
<h1>記事一覧</h1>
<ul>
  <li>2026-04-09 <a href="template.html">&lt;template&gt; の使い道</a></li>
  <li>2026-04-01 <a href="rake.html">Rake で画像を縮小</a></li>
</ul>
<p>html (1) / ruby (1) / rake (1)</p>
```

`__END__` から下はプログラムとして読まれず、`DATA` というファイルとして読めます。雛形をここに置いたので、`site.rb` 1 つを渡せば相手のところでも動きます。ERB は文字列の中の `<% %>` を Ruby として実行する標準のテンプレートで、`h` は `<template>` のような文字を無害な形に直します。

Markdown は見出しと段落、`` ` `` だけに対応しています。本格的に変換するなら、`html` の中身を Kramdown や Commonmarker の呼び出しに替えます。

## ライブラリと組み合わせる

### Rails 8 で貸出の一覧と登録を作る

> 期限切れの一覧と、入力の検査が付いた登録の API を、3 つの短いファイルで作る。

```sh
gem install rails
rails new library --minimal
cd library
bin/rails g model Book title
bin/rails g model Loan book:references member due_on:date returned_on:date
bin/rails db:migrate
```

```ruby
# app/models/book.rb
class Book < ApplicationRecord
  has_many :loans, dependent: :destroy
  validates :title, presence: true
end

# app/models/loan.rb
class Loan < ApplicationRecord
  belongs_to :book
  validates :member, :due_on, presence: true
  scope :late, ->(today = Date.current) { where(returned_on: nil, due_on: ...today).order(:due_on) }
end
```

```ruby
# app/controllers/loans_controller.rb
class LoansController < ActionController::API
  def index
    render json: Loan.late.includes(:book).map { "#{it.member}: #{it.book.title}（#{it.due_on} まで）" }
  end

  def create
    loan = Loan.new(params.expect(loan: [:book_id, :member, :due_on]))   # 受け取る項目を限る
    if loan.save
      render json: loan.slice(:id, :member), status: :created
    else
      render json: {errors: loan.errors.full_messages}, status: :unprocessable_content
    end
  end
end

# config/routes.rb
Rails.application.routes.draw do
  resources :loans, only: [:index, :create]
end
```

```sh
bin/rails runner 'Book.create!(title: "Ruby 入門").loans.create!(member: "Ann", due_on: "2026-04-01")'
bin/rails server &
curl localhost:3000/loans
# ["Ann: Ruby 入門（2026-04-01 まで）"]
curl localhost:3000/loans --json '{"loan":{"book_id":1,"member":"Bob","due_on":"2027-04-10"}}'
# {"id":2,"member":"Bob"}
curl localhost:3000/loans --json '{"loan":{"member":""}}'
# {"errors":["Book must exist","Member can't be blank","Due on can't be blank"]}
```

[Rails](/entries/rails/) のモデルには列が書いてありません。クラス名 `Loan` から表 `loans` を決め、その表の列を調べて `member` などのメソッドを用意します。`has_many` や `scope` は、クラスの本体で呼ばれてメソッドを増やす側です。素の Ruby なら、SQL の文字列、値の埋め込み、結果からオブジェクトへの詰め替え、検査を自分で書きます。始まりのない範囲 `...today` は、`"due_on" < '2026-04-10'` のような SQL になります。

`includes(:book)` を忘れてもエラーは出ません。代わりに、貸出を 1 件たどるたびに、本を探す SQL が走ります（N+1 問題）。開発中は `log/development.log` に同じ形の `SELECT` が並んでいないかを見ます。

### Sinatra 4 で URL と処理を並べる

> 小さな API を、ひな形もディレクトリー構成もなしに 1 ファイルで動かす。

```sh
gem install sinatra rackup puma
```

```ruby
# app.rb
require "sinatra"
require "json"

set :notes, {"1" => "牛乳を買う"}
set :show_exceptions, :after_handler      # 開発中も、下の error を先に使う
helpers do
  def json(value, code = 200) = [code, {"content-type" => "application/json"}, value.to_json]
end

before { @body = JSON.parse(request.body.read) if request.post? }
error(JSON::ParserError) { json({error: "JSON ではありません"}, 400) }
not_found { json({error: "見つかりません"}, 404) }

get "/notes/:id" do |id|
  text = settings.notes[id] or halt 404
  json({id:, text:})
end

post "/notes" do
  id = (settings.notes.size + 1).to_s
  settings.notes[id] = @body.fetch("text")
  json({id:}, 201)
end
```

```sh
ruby app.rb &
curl localhost:4567/notes/1                          # {"id":"1","text":"牛乳を買う"}
curl localhost:4567/notes/9                          # {"error":"見つかりません"}
curl localhost:4567/notes --json '{"text":"掃除"}'   # {"id":"2"}
curl localhost:4567/notes --json 'oops'              # {"error":"JSON ではありません"}
```

`get` も `before` も、文字列とブロックを受け取る普通のメソッドです。Ruby の Web サーバーは「リクエストのハッシュを受け取り、状態コード、ヘッダー、本文の 3 つを返す」という Rack の約束で動きます。素の Rack では URL の振り分けも 404 も `case` で書きますが、[Sinatra](/entries/sinatra/) はそれをブロックの一覧にします。`json` が返す 3 要素の配列は、Rack の形そのままです。

ブロックはリクエストごとに作られる新しいオブジェクトの中で動くので、`@body` は次のリクエストに残りません。残したい値を `@notes` に入れると、次に読んだときは `nil` です。画面、データベース、メールまで要るなら Rails のほうが、自分でつなぐ手間が減ります。

### RSpec 3 で仕様を文章のように書く

> 状況と期待する動きを入れ子で並べ、失敗したときに読めば分かる報告を得る。

```sh
gem install rspec
```

```ruby
# lib/cart.rb
class Cart
  def initialize(mailer:) = (@mailer, @items = mailer, [])
  def add(name, yen) = @items << {name:, yen:}
  def empty? = @items.empty?
  def total = @items.sum { it[:yen] }

  def checkout
    raise ArgumentError, "かごが空です" if empty?
    @mailer.deliver("合計 #{total} 円")
    @items.clear
  end
end
```

```ruby
# spec/cart_spec.rb
require_relative "../lib/cart"

RSpec.describe Cart do
  subject(:cart) { Cart.new(mailer:) }
  let(:mailer) { double("mailer", deliver: true) }      # メールは送らず、呼ばれたことだけ記録する

  it { is_expected.to be_empty }

  context "本を 2 冊入れたとき" do
    before { 2.times { cart.add("本", 1200) } }

    it "合計をメールで知らせ、かごを空にする" do
      expect { cart.checkout }.to change(cart, :total).from(2400).to(0)
      expect(mailer).to have_received(:deliver).with(/2400 円/)
    end
  end

  it "空のままでは買えない" do
    expect { cart.checkout }.to raise_error(ArgumentError, /空/)
  end
end
```

`@items.clear` を消した状態で `rspec` を実行すると、どう違ったかが文で出ます（結果の一部）。

```text
  1) Cart 本を 2 冊入れたとき 合計をメールで知らせ、かごを空にする
     Failure/Error: expect { cart.checkout }.to change(cart, :total).from(2400).to(0)
       expected `Cart#total` to have changed from 2400 to 0, but did not change
```

Ruby に付いてくる Minitest では、`class CartTest < Minitest::Test` に `test_` で始まるメソッドを書き、`assert_equal 0, cart.total` と確かめます。RSpec は「実行の前後で変わる」「例外が出る」といった条件を、`expect { … }` にブロックを渡して書けます。`be_empty` は用意された名前ではなく、`be_` の後ろに `?` を付けた `empty?` を呼びます。`be_valid` と書けば `valid?` です。

`let` のブロックは、名前が初めて使われたときに動きます。データベースに行を作るような、使われなくても動いてほしい準備には `let!` か `before` を使います。

### Sidekiq 8 で重い処理を裏に回す

> 画面を待たせずに集計やメール送信を予約し、失敗したら自動でやり直す。

Redis 7 以降が動いている状態で使います。

```sh
gem install sidekiq
```

```ruby
# jobs.rb
require "sidekiq"

class ReportJob
  include Sidekiq::Job
  sidekiq_options queue: "reports", retry: 5
  sidekiq_retry_in { |count| 2 * (count + 1) }         # 2 秒後、4 秒後…

  def perform(user_id, month)
    path = "report-#{user_id}-#{month}.csv"
    return if File.exist?(path)                        # 2 度動いても困らないようにする
    raise "集計がまだ終わっていません" unless File.exist?("ready.txt")
    tmp = "#{path}.#{jid}.tmp"
    File.write(tmp, "month,total\n#{month},12000\n")
    File.rename(tmp, path)                             # 書き終えてから本来の名前にする
    logger.info "作成: #{path}"
  end
end
```

```ruby
# enqueue.rb（Web アプリの側にあたる）
require_relative "jobs"

ReportJob.perform_async(42, "2026-04")                 # すぐに戻る
begin
  ReportJob.perform_async(42, :april)
rescue ArgumentError => e
  puts e.message.lines.first
  # Job arguments to ReportJob must be native JSON types, but :april is a Symbol.
end
```

```sh
ruby enqueue.rb
sidekiq -r ./jobs.rb -q reports     # 別の端末で動かし続ける
touch ready.txt                     # さらに別の端末で。次のやり直しで成功する
```

ログから、時刻とジョブの行だけを抜き出しました。やり直す時刻が来たかどうかは Sidekiq が間を空けて調べるので、指定した 2 秒より遅れています。

```text
02:04:08.919 class=ReportJob: start
02:04:08.920 class=ReportJob elapsed=0.001: fail
02:04:19.657 class=ReportJob: start
02:04:19.657 class=ReportJob: 作成: report-42-2026-04.csv
02:04:19.657 class=ReportJob elapsed=0.0: done
```

`Thread.new { … }` でも画面は待たせずに済みますが、サーバーを再起動すると仕事ごと消えます。[Sidekiq](/entries/sidekiq/) は、クラス名と引数を JSON にして [Redis](/entries/redis/) に置き、別のプロセスが取り出して `perform` を呼びます。サーバーとは別に台数を増やせて、例外が出たら間隔を空けてやり直します。

引数は JSON を通るので、シンボルやモデルのオブジェクトは渡せません。`user` ではなく `user.id` を渡し、`perform` の中で読み直します。途中まで進んでから失敗すると、やり直しで同じ処理が 2 度動くため、先頭で「もう済んでいるか」を確かめます。
