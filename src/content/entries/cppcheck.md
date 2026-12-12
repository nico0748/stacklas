---
name:
  en: Cppcheck
aliases:
  - cppcheck
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
  - gui
summary:
  ja: C/C++向けの静的解析ツール。未定義動作・メモリリーク・範囲外アクセス・nullポインタ参照など、コンパイラが見逃すバグを誤検知を抑えて検出する。GUI版もある。本体はGPL-3.0で、MISRA・CERT対応などを含む商用版Cppcheck Premiumもある。
  en: Static analysis of C/C++ code.
useCases:
  - C/C++ のメモリリークや範囲外アクセスを静的に検出したいとき
  - コンパイラの警告では見つからないバグを誤検知少なく探したいとき
  - MISRA などの規格対応を検討する組み込み開発で解析したいとき
links:
  website: https://cppcheck.sourceforge.io/
  repo: https://github.com/danmar/cppcheck
sources:
  github: danmar/cppcheck
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - c
---

### よく使うコマンド

すべてのチェックを有効にして解析

```sh
cppcheck --enable=all --suppress=missingIncludeSystem src/
```

CMake のコンパイルデータベースを使って解析

```sh
cppcheck --project=build/compile_commands.json
```

指摘があれば終了コード 1（CI 向け）

```sh
cppcheck --error-exitcode=1 src/
```

### 個別に抑制

```cpp
// cppcheck-suppress nullPointer
*ptr = 0;
```
