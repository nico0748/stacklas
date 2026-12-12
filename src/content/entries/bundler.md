---
name:
  en: Bundler
aliases:
  - bundle
  - Gemfile
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: Rubyアプリケーションの依存関係マネージャ。Gemfileに使うgemを書き、Gemfile.lockで全員・全環境のバージョンをそろえる。Railsなどほぼ全てのRubyプロジェクトで使われ、RubyGemsと同じリポジトリで開発されている。
  en: Manage your Ruby application's gem dependencies.
useCases:
  - Railsアプリで使うgemのバージョンをチーム全員でそろえたいとき
  - Gemfile.lockで本番とローカルの依存を一致させたいとき
  - プロジェクトごとに異なるバージョンのgemを使い分けたいとき
links:
  website: https://bundler.io/
  repo: https://github.com/rubygems/rubygems
sources:
  versionFrom: none
license: MIT
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
relations:
  depends:
    - rubygems
  pairs:
    - rails
    - rbenv
---

### Gemfile

```ruby
source "https://rubygems.org"

gem "rails", "~> 8.0"

group :development, :test do
  gem "rspec-rails"
end
```

### よく使うコマンド

Gemfile を作る / gem を追加 / インストール

```sh
bundle init
bundle add faraday
bundle install
```

Gemfile.lock のバージョンで実行

```sh
bundle exec rspec
```

更新の確認 / 特定の gem だけ更新

```sh
bundle outdated
bundle update rails
```

CI や本番の Linux 向けにロックファイルへプラットフォームを追加

```sh
bundle lock --add-platform x86_64-linux
```
