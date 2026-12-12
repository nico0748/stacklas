---
name:
  en: Rocq
aliases:
  - Rocq Prover
  - Coq
  - Gallina
category:
  main: languages
  sub: language
tags:
  - oss
summary:
  ja: 1984年にフランスのINRIAで始まった定理証明支援系Coqが、2025年の9.0でRocq Proverに改名したもの。依存型を持つ関数型言語で仕様・プログラム・証明を書き、検証済みCコンパイラーCompCertや四色定理の形式証明、教材Software Foundationsなどで使われてきた。2026年秋に9.3が公開された。
  en: An interactive theorem prover (formerly Coq) based on the Calculus of Inductive Constructions.
useCases:
  - プログラムが仕様どおり動くことを機械で検証したいとき
  - 数学の定理を形式化して証明したいとき
  - Software Foundationsで定理証明を学びたいとき
links:
  website: https://rocq-prover.org/
  repo: https://github.com/rocq-prover/rocq
  docs: https://rocq-prover.org/docs
sources:
  github: rocq-prover/rocq
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
languages:
  - rocq
relations:
  pairs:
    - ocaml
    - vscode
    - emacs
---

### opam で入れる

OCaml のパッケージマネージャー opam で Rocq と標準ライブラリを入れる（macOS・Windows は Rocq Platform のインストーラーもある）

```sh
opam install rocq-prover
opam repo add rocq-released https://rocq-prover.org/opam/released   # 追加ライブラリの配布元
opam install rocq-mathcomp-ssreflect
```

### コンパイルと対話実行

```sh
rocq compile Foo.v            # 型検査して Foo.vo を作る（9.0 より前は coqc）
rocq repl                     # 対話モード
rocq doc -d html Foo.v        # HTML のドキュメントを作る
```

### プロジェクトのビルド

`_RocqProject` に読み込みパスとファイルを書き、Makefile を生成してビルドする

```sh
echo '-Q theories MyProj' > _RocqProject
ls theories/*.v >> _RocqProject
rocq makefile -f _RocqProject -o Makefile
make
```

エディターは VS Code の VsRocq（または rocq-lsp）、Emacs の Proof General、RocqIDE が定番。
