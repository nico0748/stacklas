---
name:
  en: Common Lisp
aliases:
  - CL
  - Lisp
  - SBCL
category:
  main: languages
  sub: language
tags:
  - oss
icon: si:commonlisp
summary:
  ja: 1994年にANSI規格になった、Lisp系の汎用言語。実行中のプログラムにREPLから関数を足し替えながら開発するスタイルと、構文そのものを拡張できるマクロ、CLOSによるオブジェクト指向が特徴。処理系はオープンソースのSBCLが主流で、ネイティブコードにコンパイルして高速に動き、ほぼ毎月新版が出ている（2026年11月に2.6.11）。
  en: An ANSI-standardized, multi-paradigm Lisp dialect with powerful macros and interactive development.
useCases:
  - 動いているプログラムに関数を差し替えながら開発したいとき
  - マクロで構文そのものを拡張して専用の記法を作りたいとき
  - SBCLでネイティブに速く動く記号処理プログラムを書きたいとき
links:
  website: https://common-lisp.net/
  docs: https://www.lispworks.com/documentation/HyperSpec/Front/
platforms:
  - linux
  - macos
  - windows
languages:
  - common-lisp
relations:
  pairs:
    - emacs
---

### SBCL で動かす

バージョン確認と REPL の起動（`(exit)` で終了）

```sh
sbcl --version
sbcl
```

スクリプトとして実行

```sh
sbcl --script hello.lisp
sbcl --non-interactive --load app.lisp --eval '(main)'
```

単体で動く実行ファイルを作る

```sh
sbcl --non-interactive --load app.lisp \
  --eval '(sb-ext:save-lisp-and-die "app" :executable t :toplevel (function main))'
```

### Quicklisp でライブラリを入れる

Quicklisp を導入（初回のみ）

```sh
curl -O https://beta.quicklisp.org/quicklisp.lisp
sbcl --load quicklisp.lisp \
  --eval '(quicklisp-quickstart:install)' \
  --eval '(ql:add-to-init-file)' --quit
```

REPL からライブラリを読み込む

```lisp
(ql:quickload :alexandria)
(ql:quickload '(:dexador :jonathan))  ; HTTP クライアントと JSON
(ql:system-apropos "json")            ; 名前で検索
```

### Emacs から使う

Emacs に SLY（または SLIME）を入れて `M-x sly` で REPL に接続する。`C-c C-c` で関数の定義を、動いているプロセスへそのまま送り込める。
