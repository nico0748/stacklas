---
name:
  en: OCaml
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:ocaml/ocaml-original.svg
summary:
  ja: 強い静的型付けと型推論を備えた、実用重視の関数型言語。ネイティブコードへの高速なコンパイルが特徴で、Jane Streetの取引システム、Semgrep・Infer・Flowなどの静的解析ツール、Rocq（旧Coq）に使われている。2026年6月の5.5では、引数に受け取ったモジュールに戻り値の型が依存する関数（modular explicits）が書けるようになり、Stringに検索・置換の関数が増えた。
  en: An industrial-strength functional programming language with an emphasis on expressiveness and safety.
useCases:
  - 型推論の効いた安全な関数型でコンパイラや静的解析ツールを作りたいとき
  - ネイティブコードに速くコンパイルされる関数型の実用プログラムを書きたいとき
  - 金融など正確さが重要なシステムを型で堅く作りたいとき
links:
  website: https://ocaml.org/
  repo: https://github.com/ocaml/ocaml
  docs: https://ocaml.org/docs
sources:
  github: ocaml/ocaml
  versionFrom: none
version: 5.5.2
license: LGPL-2.1-only WITH OCaml-LGPL-linking-exception
platforms:
  - linux
  - macos
  - windows
languages:
  - ocaml
relations:
  alternatives:
    - rust
  pairs:
    - vscode
---

### opam で環境を作る

パッケージマネージャー opam を初期化し、開発ツールを入れる

```sh
opam init
opam switch create 5.5.2       # コンパイラのバージョンごとの環境
eval $(opam env)
opam install dune utop ocaml-lsp-server ocamlformat
ocaml -version
```

### dune でビルドと実行

```sh
dune init project my_app
cd my_app
dune build
dune exec my_app
dune test
dune fmt                         # ocamlformat で整形（.ocamlformat が必要）
```

ライブラリを追加したら `bin/dune` の `(libraries ...)` に書き、`opam install` で入れる。

```sh
opam install yojson
```

### REPL と単体ファイル

```sh
utop                 # 補完付きの対話環境（式は ;; で終える）
ocaml script.ml      # 1 ファイルをそのまま実行
ocamlopt main.ml -o main   # dune を使わずにネイティブコードへコンパイル
```
