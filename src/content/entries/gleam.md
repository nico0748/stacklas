---
name:
  en: Gleam
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:gleam/gleam-original.svg
summary:
  ja: Erlangの仮想マシン（BEAM）とJavaScriptの両方にコンパイルできる、静的型付けの関数型言語。nullや例外の代わりにResult型を使い、コンパイラ・ビルドツール・フォーマッター・LSPを1つのバイナリにまとめている。2026年10月の1.19では、Erlangのソースではなく抽象形式（abstract forms）を直接出力するようになり、ビルドが高速化した。
  en: A friendly, type-safe language that compiles to Erlang and JavaScript.
useCases:
  - 型安全な関数型言語でBEAM上のサーバーを作りたいとき
  - ErlangとJavaScriptの両方に同じコードを出力したいとき
  - nullや例外のない、エラーをResult型で扱う設計にしたいとき
links:
  website: https://gleam.run/
  repo: https://github.com/gleam-lang/gleam
  docs: https://gleam.run/documentation/
sources:
  github: gleam-lang/gleam
  versionFrom: github
license: Apache-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - gleam
relations:
  pairs:
    - erlang
    - javascript
  alternatives:
    - elixir
---

### プロジェクトの作成と実行

バージョン確認（Erlang ターゲットでは Erlang/OTP も必要）

```sh
gleam --version
```

新しいプロジェクトを作って実行・テスト

```sh
gleam new my_app
cd my_app
gleam run
gleam test
gleam format
```

JavaScript に出力して Node.js / Deno / Bun で動かす

```sh
gleam run --target javascript
gleam run --target javascript --runtime deno
gleam build --target javascript   # build/dev/javascript に出力
```

### パッケージの追加

Hex のパッケージを追加・削除（`gleam.toml` が更新される）

```sh
gleam add gleam_json
gleam add --dev gleeunit
gleam remove gleam_json
gleam docs build   # ドキュメントを生成
```

### デプロイ用に書き出す

Erlang ランタイムだけあれば動くディレクトリを作る

```sh
gleam export erlang-shipment
build/erlang-shipment/entrypoint.sh run
```

CLI ツール向けに 1 ファイルの escript を作る

```sh
gleam export escript
```
