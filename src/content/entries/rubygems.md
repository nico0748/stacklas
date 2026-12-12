---
name:
  en: RubyGems
aliases:
  - gem
  - rubygems.org
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: si:rubygems
summary:
  ja: Rubyに標準で付属するパッケージマネージャ（gemコマンド）と公開レジストリrubygems.org。gemのインストール・ビルド・公開を行う。アプリの依存はふつうBundler（Gemfile）で管理し、gemコマンドはツールのインストールやgemの公開に使う。
  en: Library packaging and distribution for Ruby.
useCases:
  - Ruby製のCLIツールをgemコマンドでインストールしたいとき
  - 自作のgemをビルドしてrubygems.orgに公開したいとき
  - Gemfileを使わずに手元で単発のgemを試したいとき
links:
  website: https://rubygems.org/
  repo: https://github.com/rubygems/rubygems
  docs: https://guides.rubygems.org/
sources:
  github: rubygems/rubygems
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
---

### インストールと管理

インストール（バージョン指定も可） / 一覧 / 削除

```sh
gem install rails
gem install rubocop -v 1.69.0
gem list
gem uninstall rubocop
```

RubyGems 自体を更新

```sh
gem update --system
```

### gem の作成と公開

```sh
gem build mygem.gemspec
gem signin
gem push mygem-0.1.0.gem
```
