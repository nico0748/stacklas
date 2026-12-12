---
name:
  en: Assembly
  ja: アセンブリ言語
aliases:
  - asm
  - アセンブラ
  - x86-64
  - ARM64
  - AArch64
  - NASM
category:
  main: languages
  sub: language
tags:
  - embedded
icon: devicon:nasm/nasm-original.svg
summary:
  ja: CPU の機械語命令を人が読める形で 1 行ずつ書く低水準言語で、x86-64・ARM64・RISC-V など命令セットごとに別の言語になる。今はコンパイラの出力やマルウェアの解析、OS の起動処理、暗号・動画コーデックの SIMD 最適化などで読み書きされる。x86-64 向けの定番アセンブラ NASM は 2025 年の 3.0 で Intel の新しい拡張命令 APX・AVX10 に対応し、2026 年 6 月に 3.02 が出ている。
  en: Low-level languages that map one-to-one to a CPU's machine instructions, such as x86-64 and ARM64.
useCases:
  - コンパイラが出力した機械語を読んでマルウェアや挙動を解析したいとき
  - OSの起動処理やブートローダーなど最下層のコードを書きたいとき
  - SIMD命令で暗号や動画処理のホットスポットを手作業で最適化したいとき
links:
  website: https://nasm.us/
  repo: https://github.com/netwide-assembler/nasm
  docs: https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html
platforms:
  - linux
  - macos
  - windows
languages:
  - assembly
relations:
  pairs:
    - c
    - cpp
    - ghidra
    - x64dbg
    - ida-free
    - make-gnu
---

### アセンブルとリンク

NASM（Intel 記法）でアセンブルし、`_start` から始まるプログラムを ld でリンクする

```sh
nasm -v
nasm -f elf64 hello.asm -o hello.o
ld hello.o -o hello && ./hello
```

`main` を書いて C ライブラリ（printf など）と一緒にリンクする

```sh
nasm -f elf64 -g -F dwarf prog.asm -o prog.o   # デバッグ情報付き
gcc prog.o -o prog
```

macOS（Intel）と Windows 向けの出力形式

```sh
nasm -f macho64 prog.asm -o prog.o
nasm -f win64 prog.asm -o prog.obj
```

### GNU as と ARM64

gcc 経由で GNU as（AT&T 記法が既定）を使う

```sh
gcc -c prog.s -o prog.o
gcc -nostdlib -static start.S -o start   # .S は C プリプロセッサを通してからアセンブル
```

ARM64 向けにクロスアセンブルして qemu で動かす

```sh
aarch64-linux-gnu-as hello.s -o hello.o
aarch64-linux-gnu-ld hello.o -o hello
qemu-aarch64 ./hello
```

### 逆アセンブルとデバッグ

C のソースからアセンブリを出力（Intel 記法）

```sh
gcc -O2 -S -masm=intel main.c -o main.s
```

実行ファイルを逆アセンブル

```sh
objdump -d -M intel ./prog | less
```

gdb で 1 命令ずつ実行してレジスタを見る

```sh
gdb -q ./prog -ex 'break main' -ex run -ex 'layout asm'
# stepi / info registers / x/8gx $rsp
```
