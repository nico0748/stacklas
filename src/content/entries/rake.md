---
name:
  en: Rake
aliases:
  - Rakefile
  - Ruby Make
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: devicon:ruby/ruby-original.svg
summary:
  ja: Ruby製のMake風タスクランナー。RakefileにRubyのDSLでタスクと依存関係を書く。Rubyに同梱（bundled gem）されており、Railsのタスク（db:migrateなど）やgemのビルド・テストの定番。
  en: A make-like build utility for Ruby.
useCases:
  - Railsでdb:migrateなどのタスクを実行したり独自タスクを足したいとき
  - Rubyで書いた定型作業をタスクとして呼び出せるようにしたいとき
  - gemのビルドやテストの手順をまとめたいとき
links:
  website: https://ruby.github.io/rake/
  repo: https://github.com/ruby/rake
sources:
  github: ruby/rake
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
relations:
  alternatives:
    - make-gnu
  pairs:
    - rails
    - bundler
---

### Rakefile の例

```ruby
desc "テストを実行"
task :test do
  sh "bundle exec rspec"
end

namespace :db do
  desc "シードを投入"
  task :seed do
    ruby "db/seed.rb"
  end
end

desc "挨拶（引数付き）"
task :greet, [:name] do |_t, args|
  puts "Hello, #{args[:name] || 'world'}"
end

task default: :test
```

### 実行

タスク一覧 / 実行 / 引数付きで実行

```sh
rake -T
rake
rake db:seed
rake "greet[Alice]"
```
