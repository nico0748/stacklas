---
name:
  en: ClangFormat
aliases:
  - clang-format
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:llvm/llvm-original.svg
summary:
  ja: LLVMプロジェクトのC/C++/Objective-C向けコードフォーマッタ。LLVM・Google・Chromium・Mozillaなどの既定スタイルを基に.clang-formatで細かく設定でき、Java・JavaScript・Protocol Buffersにも対応する。C/C++の事実上の標準フォーマッタ。
  en: A tool to format C/C++/Java/JavaScript/JSON/Objective-C/Protobuf/C# code.
links:
  website: https://clang.llvm.org/docs/ClangFormat.html
  repo: https://github.com/llvm/llvm-project
  docs: https://clang.llvm.org/docs/ClangFormatStyleOptions.html
sources:
  github: llvm/llvm-project
  pypi: clang-format
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - c
relations:
  pairs:
    - clang-tidy
---

### よく使うコマンド

上書き整形

```sh
clang-format -i src/*.cpp include/*.h
```

整形されていなければエラーにする（CI 向け）

```sh
clang-format --dry-run --Werror src/*.cpp
```

既定スタイルを書き出して設定ファイルの雛形にする

```sh
clang-format -style=google -dump-config > .clang-format
```

Git で変更した行だけ整形

```sh
git clang-format
```

### 設定（.clang-format）

```yaml
BasedOnStyle: Google
IndentWidth: 4
ColumnLimit: 100
```

### 一部だけ整形しない

```cpp
// clang-format off
int matrix[2][2] = {{1, 0},
                    {0, 1}};
// clang-format on
```
