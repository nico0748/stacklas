---
name:
  en: RVM
aliases:
  - Ruby Version Manager
  - Ruby enVironment Manager
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: 古くからあるRubyのバージョン・環境マネージャ。Rubyのビルドとインストール、切り替えに加え、gemset（gemのセットを分ける機能）を持つ。シェル関数として動き、cdを上書きするなど侵襲的なので、今はrbenvやmiseを選ぶことも多い。
  en: Ruby enVironment Manager. Manages Ruby application environments and enables switching between them.
useCases:
  - rvmで構築された既存のRuby環境を保守するとき
  - gemsetでプロジェクトごとにgemの集合を分けたいとき
links:
  website: https://rvm.io/
  repo: https://github.com/rvm/rvm
sources:
  github: rvm/rvm
platforms:
  - linux
  - macos
languages:
  - shell
  - ruby
relations:
  alternatives:
    - rbenv
    - mise
    - asdf
---

### セットアップ

インストール（事前に rvm.io の手順で GPG 鍵を取り込んでおく。Ubuntu は専用パッケージあり）

```sh
\curl -sSL https://get.rvm.io | bash -s stable
```

### Ruby のインストールと切り替え

```sh
rvm list known
rvm install 3.4
rvm use 3.4 --default
rvm list
```

### gemset

プロジェクト用の gemset を作って使う

```sh
rvm use 3.4@myapp --create
rvm gemset list
```
