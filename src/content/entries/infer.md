---
name:
  en: Infer
aliases:
  - fbinfer
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Meta製のJava・C・C++・Objective-C向け静的解析ツール。ビルドコマンドに割り込んで解析し、nullポインタ参照・リソースリーク・データ競合などを関数間解析で検出する。差分解析でCIに組み込める。OCaml製、MITライセンス。
  en: A static analyzer for Java, C, C++, and Objective-C.
useCases:
  - Java や C++ の null 参照やリソースリークを関数間解析で見つけたいとき
  - CI で PR の差分だけを静的解析したいとき
  - Objective-C の iOS アプリのバグを静的に検出したいとき
links:
  website: https://fbinfer.com/
  repo: https://github.com/facebook/infer
  docs: https://fbinfer.com/docs/getting-started
sources:
  github: facebook/infer
platforms:
  - linux
  - macos
languages:
  - java
  - c
  - cpp
relations:
  alternatives:
    - spotbugs
    - clang-tidy
---

### よく使うコマンド

単一ファイルを解析

```sh
infer run -- javac Hello.java
```

ビルドツール経由で解析

```sh
infer run -- ./gradlew build
infer run -- make
```

CMake のコンパイルデータベースから解析

```sh
infer run --compilation-database build/compile_commands.json
```

結果を確認

```sh
infer explore
```
