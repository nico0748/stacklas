---
name:
  en: Forth
aliases:
  - Gforth
  - ANS Forth
  - Forth-2012
category:
  main: languages
  sub: language
tags:
  - oss
summary:
  ja: 1970年頃にCharles H. Mooreが生み出した、スタックと逆ポーランド記法で書く言語。処理系がとても小さく、マイコンの上でも対話的に動かせるため、組み込み機器や機器のファームウェア（Open Firmware）、宇宙機の制御などで使われてきた。代表的な処理系のGNU Gforthは、2026年10月に初の1.0版を公開した。
  en: A stack-based, extensible language with an interactive interpreter, popular in embedded systems.
useCases:
  - メモリの小さなマイコン上で対話的に動かしながら開発したいとき
  - 自分で言語を拡張しながら小さな処理系を作りたいとき
  - 機器のファームウェアや制御プログラムを最小限のコードで書きたいとき
links:
  website: https://forth-standard.org/
  docs: https://gforth.org/manual/
version: Forth-2012
platforms:
  - linux
  - macos
  - windows
languages:
  - forth
relations:
  alternatives:
    - c
    - assembly
---

### Gforth を動かす

```sh
brew install gforth               # macOS
sudo apt install gforth           # Debian / Ubuntu
gforth --version
```

ファイルを実行して終了する

```sh
gforth app.fs -e bye
gforth-fast app.fs -e "main bye"  # 高速版で main ワードを実行
```

### 対話モードで調べる

```forth
words              \ 定義済みのワード一覧
see dup            \ ワードの定義を表示
.s                 \ スタックの中身を表示
include app.fs     \ ファイルを読み込む
```

### マイコンで使う

Mecrisp-Stellaris（ARM Cortex-M）や FlashForth（AVR・PIC）を書き込んだマイコンにシリアル端末でつなぎ、その場でワードを定義して動かす

```sh
picocom -b 115200 /dev/ttyUSB0
```
