---
name:
  en: Elixir
aliases:
  - ex
  - exs
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:elixir/elixir-original.svg
summary:
  ja: Erlangの仮想マシン（BEAM）上で動く関数型の動的言語。軽量プロセスと監視ツリーによる高い並行性と耐障害性を持ち、WebフレームワークのPhoenixやLiveViewでリアルタイムなWebサービスに使われる。2026年6月の1.20では、型注釈なしでもすべての構文の型を推論してバグを警告する段階的型付けが入った。
  en: A dynamic, functional language for building scalable and maintainable applications on the Erlang VM.
useCases:
  - Phoenix LiveViewでリアルタイムなWebサービスを作りたいとき
  - 多数の接続を同時に扱う耐障害性の高いサーバーを作りたいとき
  - 監視ツリーで落ちても自動復旧するバックエンドを組みたいとき
links:
  website: https://elixir-lang.org/
  repo: https://github.com/elixir-lang/elixir
  docs: https://hexdocs.pm/elixir/
sources:
  github: elixir-lang/elixir
  endoflife: elixir
  versionFrom: endoflife
license: Apache-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - elixir
relations:
  pairs:
    - erlang
    - postgresql
  alternatives:
    - ruby
    - go
---

### 実行と対話環境

バージョン確認（Erlang/OTP が先に入っている必要がある）

```sh
elixir --version
```

スクリプト（.exs）を実行

```sh
elixir hello.exs
elixir -e 'IO.puts(Enum.sum(1..10))'
```

対話環境 IEx を起動（`h Enum.map` でドキュメント、`recompile` で再読み込み）

```sh
iex
iex -S mix   # プロジェクトを読み込んで起動
```

### Mix でプロジェクト管理

プロジェクトの作成・依存の取得・テスト・整形

```sh
mix new my_app --sup   # 監視ツリー付きの雛形
cd my_app
mix deps.get           # mix.exs の deps を Hex から取得
mix test
mix format
```

本番用のリリース（Erlang ランタイムごと 1 ディレクトリにまとめる）

```sh
MIX_ENV=prod mix release
_build/prod/rel/my_app/bin/my_app start
```

### Phoenix

Phoenix のプロジェクトを作って起動

```sh
mix archive.install hex phx_new
mix phx.new hello --database postgres
cd hello && mix ecto.create
mix phx.server   # http://localhost:4000
```
