---
name:
  en: SystemVerilog
aliases:
  - Verilog
  - Verilog HDL
  - SV
  - HDL
category:
  main: languages
  sub: language
tags:
  - spec
icon: devicon:systemverilog/systemverilog-original.svg
summary:
  ja: デジタル回路を記述・検証するハードウェア記述言語（HDL）で、2009 年に Verilog を取り込んで IEEE 1800 に一本化された。FPGA・ASIC の設計と、UVM による大規模な検証で業界標準になっている。最新規格は 2024 年 2 月に公開された IEEE 1800-2023 で、IEEE GET Program から無償で入手でき、オープンソースの Verilator 5 や Icarus Verilog でも主要な機能を試せる。
  en: Hardware description and verification language that unified Verilog under IEEE 1800.
useCases:
  - FPGAやASICのデジタル回路を設計したいとき
  - UVMで大規模な回路の検証環境を作りたいとき
  - テストベンチでシミュレーションして回路の不具合を見つけたいとき
links:
  website: https://standards.ieee.org/standard/1800-2023.html
  docs: https://ieeexplore.ieee.org/document/10458102
version: IEEE 1800-2023
platforms:
  - linux
  - macos
  - windows
languages:
  - systemverilog
relations:
  alternatives:
    - vhdl
  pairs:
    - cpp
    - python
    - tcl
---

### インストール

Icarus Verilog と Verilator、波形ビューアーを入れる

```sh
sudo apt install iverilog verilator gtkwave   # Ubuntu / Debian
brew install icarus-verilog verilator         # macOS
iverilog -V && verilator --version
```

### シミュレーションの実行

Icarus Verilog（-g2012 で SystemVerilog として読む）

```sh
iverilog -g2012 -o sim design.sv tb.sv
vvp sim
```

Verilator でテストベンチごと C++ にしてビルド・実行（--trace で VCD 波形を出力）

```sh
verilator --binary --trace -j 0 --top-module tb design.sv tb.sv
./obj_dir/Vtb
gtkwave wave.vcd
```

### Lint と論理合成

Verilator で静的チェックだけ行う

```sh
verilator --lint-only -Wall design.sv
```

Yosys で論理合成して回路規模を見る

```sh
yosys -p "read_verilog -sv counter.sv; synth -top counter; stat"
```
