---
name:
  en: Erlang
aliases:
  - Erlang/OTP
  - OTP
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:erlang/erlang-original.svg
summary:
  ja: Ericssonが電話交換機のために開発した、並行処理と耐障害性に特化した関数型言語。標準ライブラリ群OTPと仮想マシンBEAMを含み、RabbitMQ・WhatsAppのメッセージング基盤やElixir・Gleamの実行環境として使われている。2026年5月のOTP 29では、実行時の独自の型になるネイティブレコード（試験的）や、1回の反復で複数の値を作れる内包表記が入った。
  en: A functional language and runtime (OTP) for building massively concurrent, fault-tolerant systems.
useCases:
  - RabbitMQのように大量の並行処理を扱うメッセージング基盤を作りたいとき
  - 止められない通信システムをOTPの監視機構で運用したいとき
  - ElixirやGleamの実行環境であるBEAMの中身を理解したいとき
links:
  website: https://www.erlang.org/
  repo: https://github.com/erlang/otp
  docs: https://www.erlang.org/doc/
sources:
  github: erlang/otp
  endoflife: erlang
  versionFrom: endoflife
license: Apache-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - erlang
relations:
  alternatives:
    - go
---

### シェルとコンパイル

バージョン（OTP リリース番号）を確認

```sh
erl -noshell -eval 'io:format("~s~n", [erlang:system_info(otp_release)]), halt().'
```

対話シェルを起動（式は `.` で終える。`q().` で終了）

```sh
erl
```

モジュールをコンパイルして関数を実行

```sh
erlc hello.erl                      # hello.beam ができる
erl -noshell -s hello main -s init stop
```

1 ファイルのスクリプトとして実行（先頭に `#!/usr/bin/env escript` と `main(Args)` を書く）

```sh
escript script.erl arg1
```

### rebar3 でプロジェクト管理

OTP アプリケーションの雛形・ビルド・テスト

```sh
rebar3 new app my_app
cd my_app
rebar3 compile
rebar3 eunit          # 単体テスト
rebar3 shell          # 依存を読み込んだシェル
```

本番用リリースを作る

```sh
rebar3 new release my_rel
rebar3 as prod release
_build/prod/rel/my_rel/bin/my_rel foreground
```

### 実行中のノードを調べる

シェルから使う観察ツール

```erlang
observer:start().          % プロセス・メモリを GUI で表示
erlang:processes().        % 全プロセスの Pid 一覧
erlang:memory(total).      % 使用メモリ（バイト）
```
