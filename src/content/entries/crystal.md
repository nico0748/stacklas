---
name:
  en: Crystal
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:crystal/crystal-original.svg
summary:
  ja: Ruby に似た読みやすい文法のまま、静的型付けと LLVM によるネイティブコンパイルで高速に動く言語。型推論で型注釈をほとんど書かずに済み、null の扱い漏れもコンパイル時に検出する。Web API や CLI ツールで使われ、2026年10月の 1.22 では全ターゲットでネイティブのイベントループが使われるようになり、aarch64 Linux が Tier 1 サポートになった。
  en: A language for humans and computers, with Ruby-inspired syntax and statically type-checked native compilation.
useCases:
  - Rubyのような読みやすさで高速なCLIツールを作りたいとき
  - 型推論を使い、型注釈を書かずに静的型付けの安全性が欲しいとき
  - ネイティブ実行ファイルで動くWeb APIを書きたいとき
links:
  website: https://crystal-lang.org/
  repo: https://github.com/crystal-lang/crystal
  docs: https://crystal-lang.org/reference/
sources:
  github: crystal-lang/crystal
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
languages:
  - crystal
relations:
  alternatives:
    - ruby
    - go
---

### 実行とビルド

```sh
crystal --version
crystal run app.cr                 # コンパイルしてすぐ実行
crystal app.cr                     # 上と同じ
crystal eval 'puts 2 ** 10'        # 1 行だけ実行
crystal build app.cr --release     # 最適化してバイナリを作る
crystal build app.cr --release --static   # 静的リンク（Alpine Linux などで）
```

### Shards で依存を管理

```sh
crystal init app my_app            # アプリの雛形（shard.yml 付き）
shards install                     # shard.yml の依存を取得（shard.lock を作る）
shards update
shards build --release             # shard.yml の targets をビルド
```

### テストと整形

```sh
crystal spec                       # spec/ 以下のテストを実行
crystal tool format                # コードを整形
crystal docs                       # API ドキュメントを生成
```
