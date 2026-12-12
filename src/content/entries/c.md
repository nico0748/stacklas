---
name:
  en: C
aliases:
  - C言語
  - ANSI C
  - C23
category:
  main: languages
  sub: language
tags:
  - spec
icon: devicon:c/c-original.svg
summary:
  ja: 1972年にベル研究所で生まれた、ハードウェアに近い処理を書けるシステムプログラミング言語。Linuxカーネルや組み込み機器、SQLite・Redis・CPythonなどの土台で今も使われる。現行規格はC23（ISO/IEC 9899:2024）で、GCC 15から既定の規格になった。
  en: A low-level, portable systems programming language standardized by ISO.
useCases:
  - Linuxカーネルや組み込み機器など、ハードウェアに近いコードを書きたいとき
  - OSやライブラリの土台となる高速で小さなプログラムを作りたいとき
  - 他の言語から呼び出せるポータブルなライブラリを作りたいとき
links:
  website: https://www.open-std.org/jtc1/sc22/wg14/
  docs: https://en.cppreference.com/w/c
version: C23
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
languages:
  - c
relations:
  pairs:
    - make-gnu
    - cmake
    - meson
    - clang-format
    - cppcheck
  alternatives:
    - cpp
    - rust
    - zig
---

### コンパイルと実行

コンパイラのバージョン確認

```sh
gcc --version
clang --version
```

警告を有効にしてコンパイルし、実行

```sh
gcc -std=c23 -Wall -Wextra -O2 -o app main.c
./app
```

デバッグ情報付きでビルドして GDB で調べる

```sh
gcc -g -O0 -o app main.c
gdb ./app
```

### サニタイザーと静的解析

メモリ破壊や未定義動作を実行時に検出

```sh
gcc -g -fsanitize=address,undefined -o app main.c
./app
```

GCC の静的解析（-fanalyzer）

```sh
gcc -fanalyzer -c main.c
```

### ライブラリとリンク

オブジェクトファイルを作ってリンク

```sh
gcc -c util.c main.c
gcc -o app main.o util.o -lm   # -lm で数学ライブラリをリンク
```

pkg-config でライブラリのフラグを取得

```sh
gcc main.c $(pkg-config --cflags --libs libcurl) -o app
```

静的ライブラリを作る

```sh
ar rcs libutil.a util.o
gcc main.c -L. -lutil -o app
```
