---
name:
  en: Racket
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:racket/racket-original.svg
summary:
  ja: Schemeから発展したLisp系の言語で、`#lang` の1行で言語そのものを切り替えられる「言語を作るための言語」。教育（How to Design Programs）や、DSL・型付き言語（Typed Racket）の研究開発に使われ、統合開発環境DrRacketが付属する。2025年11月の9.0で複数コアで同時に動く並列スレッドが入り、2026年8月に9.3が出た。
  en: A general-purpose, multi-paradigm Lisp/Scheme descendant for language-oriented programming.
useCases:
  - 言語そのものを作ったりDSLを実験したりしたいとき
  - How to Design Programsなどでプログラミングを学びたいとき
  - Typed Racketで型付けの研究や試作をしたいとき
links:
  website: https://racket-lang.org/
  repo: https://github.com/racket/racket
  docs: https://docs.racket-lang.org/
sources:
  github: racket/racket
  versionFrom: github
license: MIT OR Apache-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - racket
relations:
  alternatives:
    - common-lisp
---

### 実行と REPL

バージョン確認と REPL（`(exit)` または Ctrl+D で終了）

```sh
racket --version
racket
```

ファイルを実行（先頭行の `#lang racket` などで言語が決まる）

```sh
racket hello.rkt
racket -e '(displayln (* 6 7))'
```

### raco でビルドとパッケージ管理

```sh
raco make hello.rkt          # バイトコードにコンパイル（compiled/ に出力）
raco test hello.rkt          # module+ test のテストを実行
raco exe -o hello hello.rkt  # 実行ファイルを作る
raco distribute dist hello   # ランタイムごと配布用ディレクトリにまとめる
raco pkg install gregor      # pkgs.racket-lang.org からパッケージを入れる
raco docs                    # ローカルのドキュメントをブラウザで開く
```

### DrRacket

付属の IDE を起動。教育用の言語（Beginning Student など）は「Language」メニューで選ぶ。

```sh
drracket
```
