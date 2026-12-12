---
name:
  en: Scheme
aliases:
  - R7RS
  - GNU Guile
  - Chez Scheme
  - Chibi-Scheme
  - Gauche
category:
  main: languages
  sub: language
tags:
  - oss
summary:
  ja: 1975年にMITで生まれたLisp系の言語で、仕様を小さく保ちつつ、末尾呼び出しの最適化・第一級の継続・衛生的マクロを備える。SICPなどの教材として知られ、GNU GuixやLilyPondの拡張言語（GNU Guile）、Racketの実行基盤（Chez Scheme）としても使われている。現行の標準は2013年のR7RS smallで、大きな標準ライブラリを定めるR7RS largeの策定が続いている。
  en: A minimalist Lisp dialect with proper tail calls, first-class continuations and hygienic macros, standardized as R7RS.
useCases:
  - SICPのような教材でプログラミングの原理を学びたいとき
  - GNU Guileなどをアプリの拡張言語として組み込みたいとき
  - 仕様の小さな言語で処理系やインタープリターを自作したいとき
links:
  website: https://www.scheme.org/
  docs: https://standards.scheme.org/
version: R7RS
platforms:
  - linux
  - macos
  - windows
languages:
  - scheme
relations:
  alternatives:
    - racket
    - common-lisp
    - clojure
  pairs:
    - emacs
---

### 処理系を入れる

代表的な処理系（GNU Guile・Chez Scheme・Chibi-Scheme・Gauche）を入れる

```sh
brew install guile chezscheme chibi-scheme gauche   # macOS
sudo apt install guile-3.0 chezscheme chibi-scheme  # Debian / Ubuntu
guile --version
```

### 実行とコンパイル

スクリプトを実行（R7RS のファイルは先頭に `(import (scheme base) ...)` を書く）

```sh
guile --r7rs main.scm             # Guile（-L . でライブラリの検索パスを追加）
chibi-scheme -I . main.scm        # Chibi-Scheme
scheme --script main.ss           # Chez Scheme（R6RS ベース。Debian 系のコマンド名は chezscheme）
gosh main.scm                     # Gauche
```

Guile はファイルを自動でバイトコードにコンパイルしてキャッシュする。明示的にコンパイルするなら

```sh
guild compile -o main.go main.scm
```

### ライブラリ管理

R6RS / R7RS 向けのパッケージマネージャー Akku（Chez・Guile・Chibi などに対応）

```sh
akku init myproject       # プロジェクトを作る
akku install chez-srfi    # パッケージを追加
.akku/env                 # 依存関係を読み込んだ環境に入る
```

Emacs から使うときは Geiser（`M-x geiser`）で REPL に接続し、`C-c C-e` などで定義を送り込める。
