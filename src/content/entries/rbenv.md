---
name:
  en: rbenv
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: Rubyのバージョンを切り替える定番ツール。.ruby-versionでプロジェクトごとに固定でき、インストールはruby-buildプラグインで行う。pyenvはrbenvをもとに作られている。
  en: Manage your app's Ruby environment.
useCases:
  - プロジェクトごとに異なるRubyのバージョンを使い分けたいとき
  - .ruby-versionでチームのRubyバージョンをそろえたいとき
  - シェルへの影響が少ない方法でRubyを切り替えたいとき
links:
  repo: https://github.com/rbenv/rbenv
sources:
  github: rbenv/rbenv
platforms:
  - linux
  - macos
languages:
  - shell
  - ruby
---

### セットアップ

インストール（Homebrew。ruby-build も一緒に入る）とシェル組み込み

```sh
brew install rbenv
rbenv init
```

### よく使うコマンド

インストール可能なバージョン / インストール

```sh
rbenv install -l
rbenv install 3.4.1
```

このディレクトリで使うバージョン（.ruby-version）/ 全体のデフォルト

```sh
rbenv local 3.4.1
rbenv global 3.4.1
```

現在のバージョン / インストール済み一覧

```sh
rbenv version
rbenv versions
```
