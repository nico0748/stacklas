---
name:
  en: VHDL
aliases:
  - VHSIC Hardware Description Language
  - VHDL-2008
  - VHDL-2019
  - HDL
category:
  main: languages
  sub: language
tags:
  - spec
summary:
  ja: 米国防総省の VHSIC 計画から生まれ、IEEE 1076 として標準化されたハードウェア記述言語（HDL）。Ada 由来の厳密な型と冗長だが読み違えにくい構文が特徴で、FPGA 設計や航空宇宙・防衛・産業機器の分野、欧州で広く使われる。最新規格は VHDL-2019（IEEE 1076-2019）で、オープンソースのシミュレーター GHDL や NVC でも VHDL-2008 の機能を使える。
  en: Strongly typed hardware description language standardized as IEEE 1076.
useCases:
  - FPGAの回路を厳密な型で設計したいとき
  - 宇宙・防衛・産業機器などの回路を長期にわたって保守したいとき
  - テストベンチで回路の動作をシミュレーションして確かめたいとき
links:
  website: https://ieee-p1076.gitlab.io/
  docs: https://standards.ieee.org/ieee/1076/5179/
version: IEEE 1076-2019
platforms:
  - linux
  - macos
  - windows
languages:
  - vhdl
relations:
  pairs:
    - python
    - tcl
---

### インストール

GHDL・NVC と波形ビューアーを入れる

```sh
sudo apt install ghdl nvc gtkwave   # Ubuntu / Debian
ghdl --version && nvc --version
```

### GHDL で実行

解析（-a）・組み立て（-e）・実行（-r）を順に行う

```sh
ghdl -a --std=08 design.vhd tb.vhd
ghdl -e --std=08 tb
ghdl -r --std=08 tb --vcd=wave.vcd --stop-time=1us
```

回路をネットリスト（VHDL）として論理合成する

```sh
ghdl --synth --std=08 design.vhd -e counter
```

### NVC で実行

解析から実行まで 1 行で（--wave で FST 波形を出力）

```sh
nvc -a design.vhd tb.vhd -e tb -r --wave
gtkwave tb.fst
```
