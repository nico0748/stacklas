---
name:
  en: RuboCop
aliases:
  - rubocop
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:rubocop
summary:
  ja: Rubyの定番Linter兼フォーマッタ。Rubyスタイルガイドに基づく数百のCop（ルール）を持ち、多くを自動修正できる。rubocop-rails・rubocop-rspecなどの拡張があり、Rails 7.2以降の新規アプリにはrubocop-rails-omakaseが標準で入る。
  en: A Ruby static code analyzer and formatter, based on the community Ruby style guide.
useCases:
  - Ruby のコードをスタイルガイドに沿って自動修正したいとき
  - Rails アプリでチームの書き方を統一したいとき
  - rubocop-rspec などで RSpec のテストコードも検査したいとき
links:
  website: https://rubocop.org/
  repo: https://github.com/rubocop/rubocop
  docs: https://docs.rubocop.org/rubocop/
sources:
  github: rubocop/rubocop
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
relations:
  pairs:
    - rails
---

### よく使うコマンド

検査

```sh
bundle exec rubocop
```

安全な自動修正だけ適用

```sh
bundle exec rubocop -a
```

安全でない修正も含めて自動修正

```sh
bundle exec rubocop -A
```

今ある違反を .rubocop_todo.yml に棚上げ

```sh
bundle exec rubocop --auto-gen-config
```

### 設定（.rubocop.yml）

```yaml
plugins:
  - rubocop-rails
inherit_from: .rubocop_todo.yml

AllCops:
  TargetRubyVersion: 3.4
  NewCops: enable

Style/StringLiterals:
  EnforcedStyle: double_quotes
```
