---
name:
  en: Ada
category:
  main: languages
  sub: language
tags:
  - spec
icon: si:ada
summary:
  ja: 米国国防総省の要請で生まれ、1983年に標準化された、安全性と信頼性を重視するシステムプログラミング言語。範囲付きの強い型付け・契約（Pre/Post）・言語組み込みのタスクを備え、航空機・鉄道・宇宙・防衛などの安全が重要な分野で使われる。現行規格はAda 2022（ISO/IEC 8652:2023）で、サブセットのSPARKを使うと実行時エラーがないことを数学的に証明できる。
  en: A strongly typed language designed for safe, reliable, long-lived systems software.
useCases:
  - 航空機や鉄道など、安全性が求められる組み込みソフトを書きたいとき
  - 実行時エラーがないことをSPARKで数学的に証明したいとき
  - 長期間保守する防衛・宇宙分野のシステムを強い型で堅く作りたいとき
links:
  website: https://ada-lang.io/
  docs: https://learn.adacore.com/
version: Ada 2022
platforms:
  - linux
  - macos
  - windows
languages:
  - ada
relations:
  alternatives:
    - rust
---

### インストールと確認

Alire（Ada のパッケージマネージャー）を入れ、GNAT コンパイラと gprbuild を選んで導入

```sh
alr version
alr toolchain --select
```

GCC 同梱の GNAT を使う場合のバージョン確認

```sh
gnat --version
```

### ビルドと実行

1 ファイルのプログラムをビルドして実行

```sh
gnatmake -gnat2022 main.adb
./main
```

契約（Pre / Post）と警告を有効にしてビルド

```sh
gnatmake -gnat2022 -gnata -gnatwa main.adb
```

プロジェクトファイル（.gpr）でビルド

```sh
gprbuild -P hello.gpr
```

### Alire でプロジェクト管理

プロジェクトの作成・依存の追加・実行

```sh
alr init --bin hello
cd hello
alr with aunit
alr build
alr run
```

ライブラリを検索

```sh
alr search json
```
