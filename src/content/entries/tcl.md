---
name:
  en: Tcl
aliases:
  - Tool Command Language
  - Tcl/Tk
  - tclsh
category:
  main: languages
  sub: language
tags:
  - oss
  - embedded
summary:
  ja: 1988年に John Ousterhout 氏が作った、「すべてが文字列」というシンプルな文法の組み込み用スクリプト言語。GUI ツールキット Tk と組み合わせたデスクトップアプリ、Expect による対話操作の自動化、FPGA・半導体設計ツールの制御スクリプト、SQLite のテストなどで使われている。2026年の 9.1 では Unicode 正規化の unicode コマンドやリストを絞り込む lfilter コマンドが加わった。
  en: Tool Command Language, a simple embeddable scripting language, often paired with the Tk GUI toolkit.
useCases:
  - Tkで軽いデスクトップアプリを素早く作りたいとき
  - Expectで対話的なコマンド操作を自動化したいとき
  - アプリや回路設計ツールにスクリプト機能を組み込みたいとき
links:
  website: https://www.tcl-lang.org/
  repo: https://core.tcl-lang.org/tcl/
  docs: https://www.tcl-lang.org/man/tcl9.1/
version: 9.1.0
license: TCL
platforms:
  - linux
  - macos
  - windows
languages:
  - tcl
relations:
  pairs:
    - sqlite
  alternatives:
    - python
    - perl
    - lua
---

### tclsh と wish の起動

バージョン確認とスクリプトの実行

```sh
echo 'puts [info patchlevel]' | tclsh
tclsh script.tcl arg1 arg2      # 引数は $argv に入る
```

対話モード（終了は `exit`）と、Tk の GUI 付きシェル

```sh
tclsh
wish app.tcl
```

### パッケージの読み込み

```tcl
package require Tcl 9.0       # バージョンの下限を確認
package require http          # 標準で付いてくるパッケージ
package names                 # 読み込み可能なパッケージ一覧
```

Tcllib（標準的な拡張ライブラリ集）はパッケージマネージャーで入れる

```sh
sudo apt install tcllib
brew install tcl-tk
```

### Expect で対話操作を自動化

```sh
expect -c 'spawn ftp example.com; expect "Name"; send "anonymous\r"; interact'
autoexpect                    # 手で操作した内容から Expect スクリプトを生成
```
