---
name:
  en: C++
aliases:
  - cpp
  - CPP
  - C++23
  - C++26
category:
  main: languages
  sub: language
tags:
  - spec
icon: devicon:cplusplus/cplusplus-original.svg
summary:
  ja: Cを土台にクラス・テンプレート・RAIIなどを加えた、高速性と抽象化を両立するシステムプログラミング言語。ゲームエンジン、ブラウザ、データベース、LLM推論エンジンなど性能が重要なソフトウェアで広く使われる。現行規格はC++23で、静的リフレクションや契約（contracts）を含むC++26の仕様が2026年に固まり、ISOでの発行を待っている。
  en: A high-performance systems language with zero-cost abstractions, standardized by ISO.
useCases:
  - ゲームエンジンなど性能が重要なソフトを作りたいとき
  - テンプレートやRAIIで抽象化しつつ高速なライブラリを書きたいとき
  - ブラウザやデータベースなど大規模な既存C++コードに手を入れたいとき
links:
  website: https://isocpp.org/
  repo: https://github.com/cplusplus/draft
  docs: https://cpprefjp.github.io/
sources:
  github: cplusplus/draft
  versionFrom: none
version: C++23
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
languages:
  - cpp
relations:
  pairs:
    - cmake
    - vcpkg
    - conan
    - clang-tidy
    - clion
    - qt
  alternatives:
    - rust
    - dlang
---

### コンパイルと実行

コンパイラのバージョン確認

```sh
g++ --version
clang++ --version
```

C++23 を指定してコンパイルし、実行

```sh
g++ -std=c++23 -Wall -Wextra -O2 -o app main.cpp
./app
```

メモリ破壊・未定義動作を実行時に検出

```sh
g++ -std=c++23 -g -fsanitize=address,undefined -o app main.cpp
```

### CMake でビルド

最小の CMakeLists.txt

```cmake
cmake_minimum_required(VERSION 3.28)
project(app LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 23)
add_executable(app main.cpp)
```

構成してビルド

```sh
cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build
```

### ライブラリの導入

vcpkg（マニフェストモード）で依存を追加

```sh
vcpkg new --application
vcpkg add port fmt
cmake -S . -B build -DCMAKE_TOOLCHAIN_FILE="$VCPKG_ROOT/scripts/buildsystems/vcpkg.cmake"
```

Conan で依存をインストール

```sh
conan install . --build=missing
```
