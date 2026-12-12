---
name:
  en: CMake
aliases:
  - CMakeLists.txt
  - ctest
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: devicon:cmake/cmake-original.svg
summary:
  ja: C/C++の事実上の標準ビルドシステム生成ツール。CMakeLists.txtからNinja・Makefile・Visual Studio・Xcodeなどのビルドファイルを生成する。テスト（CTest）、インストール、パッケージ作成（CPack）、プリセット（CMakePresets.json）にも対応。CMake 4.0で3.5未満との互換性が削除された。
  en: CMake is a cross-platform, open-source build system generator.
useCases:
  - C/C++プロジェクトをWindows・macOS・Linuxでビルドできるようにしたいとき
  - Visual StudioやXcodeのプロジェクトファイルを生成したいとき
  - C++ライブラリにCTestのテストやCPackのパッケージ作成を付けたいとき
links:
  website: https://cmake.org/
  repo: https://github.com/Kitware/CMake
  docs: https://cmake.org/cmake/help/latest/
sources:
  github: Kitware/CMake
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - c
relations:
  alternatives:
    - meson
    - bazel
  pairs:
    - make-gnu
---

### CMakeLists.txt の例

```cmake
cmake_minimum_required(VERSION 3.20)
project(hello LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)

add_executable(hello src/main.cpp)
find_package(Threads REQUIRED)
target_link_libraries(hello PRIVATE Threads::Threads)
```

### ビルド

構成（Ninja・Release） / ビルド / テスト / インストール

```sh
cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build -j
ctest --test-dir build
cmake --install build --prefix "$HOME/.local"
```

CMakePresets.json のプリセットを使う

```sh
cmake --list-presets
cmake --preset release
cmake --build --preset release
```
