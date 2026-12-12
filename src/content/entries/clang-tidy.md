---
name:
  en: clang-tidy
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:llvm/llvm-original.svg
summary:
  ja: LLVMプロジェクトのClangベースのC/C++向けLinter。バグの可能性（bugprone）、モダンなC++への書き換え（modernize）、C++ Core Guidelines、性能などのチェックを持ち、一部は自動修正できる。compile_commands.jsonでビルド設定を読み込んで解析する。
  en: A clang-based C++ "linter" tool.
useCases:
  - C++ のバグになりやすい書き方を静的に検出したいとき
  - 古い C++ コードをモダンな書き方へ自動で書き換えたいとき
  - C++ Core Guidelines への準拠をチェックしたいとき
links:
  website: https://clang.llvm.org/extra/clang-tidy/
  docs: https://clang.llvm.org/extra/clang-tidy/checks/list.html
sources:
  pypi: clang-tidy
license: Apache-2.0 WITH LLVM-exception
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - c
relations:
  alternatives:
    - cppcheck
---

### よく使うコマンド

CMake でコンパイルデータベース（compile_commands.json）を出力

```sh
cmake -S . -B build -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
```

ビルド設定を読み込んで解析

```sh
clang-tidy -p build src/main.cpp
```

プロジェクト全体を並列で解析

```sh
run-clang-tidy -p build
```

自動修正

```sh
clang-tidy -p build --fix src/main.cpp
```

### 設定（.clang-tidy）

```yaml
Checks: '-*,bugprone-*,modernize-*,performance-*'
WarningsAsErrors: 'bugprone-*'
```

### 個別に抑制

```cpp
int* p = (int*)malloc(4);  // NOLINT(cppcoreguidelines-pro-type-cstyle-cast)
```
