---
name:
  en: Ruby
aliases:
  - CRuby
  - MRI
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:ruby/ruby-original.svg
summary:
  ja: まつもとゆきひろ氏が開発した、書きやすさと読みやすさを重視したオブジェクト指向スクリプト言語。Ruby on RailsとともにWeb開発で広く使われ、毎年12月25日に新バージョンが出る。2025年12月の4.0では次世代JITのZJIT（試験段階）と、実験的な分離機能Ruby Boxが入り、SetとPathnameが組み込みクラスになった。
  en: A dynamic, open source programming language with a focus on simplicity and productivity.
useCases:
  - Ruby on RailsでWebアプリを素早く立ち上げたいとき
  - 読みやすく書きやすいスクリプトで作業を自動化したいとき
  - Webサービスのプロトタイプを短期間で作りたいとき
links:
  website: https://www.ruby-lang.org/ja/
  repo: https://github.com/ruby/ruby
  docs: https://docs.ruby-lang.org/ja/latest/doc/index.html
sources:
  github: ruby/ruby
  endoflife: ruby
  versionFrom: endoflife
license: Ruby OR BSD-2-Clause
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
relations:
  pairs:
    - rails
    - bundler
    - rubygems
    - rbenv
  alternatives:
    - python
---

### 実行

バージョン確認とスクリプトの実行

```sh
ruby -v
ruby app.rb
```

対話環境（REPL）を起動

```sh
irb
```

1行だけ実行

```sh
ruby -e 'puts [3, 1, 2].sort.inspect'
```

JIT を有効にして実行（ZJIT は Ruby 4.0 では試験段階）

```sh
ruby --yjit app.rb
ruby --zjit app.rb
```

### Bundler で gem を管理

gem を直接インストール

```sh
gem install rubocop
```

Gemfile で依存を管理し、ロックされたバージョンで実行

```sh
bundle init
bundle add nokogiri
bundle install
bundle exec ruby app.rb
```

### 基本の構文

文字列の埋め込み・キーワード引数・1行メソッド定義

```ruby
name = "Ruby"
puts "Hello, #{name}!"

def greet(name, greeting: "こんにちは")
  "#{greeting}、#{name}さん"
end

def square(x) = x * x

greet("Alice", greeting: "やあ")  # => "やあ、Aliceさん"
```

nil かもしれない値に安全にメソッドを呼ぶ

```ruby
email = user&.profile&.email || "未登録"
```

### ブロックとコレクション

配列の変換・絞り込み・集計

```ruby
nums = [1, 2, 3, 4, 5]
nums.map { |n| n * 2 }     # => [2, 4, 6, 8, 10]
nums.select(&:even?)       # => [2, 4]
nums.sum                   # => 15
nums.each_slice(2).to_a    # => [[1, 2], [3, 4], [5]]
nums.map { it * 10 }       # Ruby 3.4 以降は it でブロック引数を参照
```

ハッシュの操作

```ruby
user = { name: "Alice", age: 30 }
user[:name]                       # => "Alice"
user.fetch(:email, "なし")        # キーが無いときの既定値
user.transform_values(&:to_s)     # => {name: "Alice", age: "30"}
user.each { |key, value| puts "#{key}: #{value}" }
```

### クラスと Data

属性・初期化・メソッドを持つクラス

```ruby
class Dog
  attr_reader :name

  def initialize(name)
    @name = name
  end

  def to_s = "Dog(#{name})"
end

puts Dog.new("Pochi")  # => Dog(Pochi)
```

不変の値オブジェクトは `Data.define`（Ruby 3.2 以降）

```ruby
Point = Data.define(:x, :y)
pt = Point.new(x: 1, y: 2)
pt.with(y: 5)  # => #<data Point x=1, y=5>
```

### パターンマッチ

ハッシュの構造で分岐し、値を変数に取り出す

```ruby
case response
in { status: "ok", data: { id: Integer => id } }
  puts "id=#{id}"
in { status: "error", message: }
  warn message
end
```
