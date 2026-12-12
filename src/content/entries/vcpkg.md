---
name:
  en: vcpkg
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: Microsoft製のC/C++ライブラリマネージャ。数千のライブラリをソースからビルドして導入し、CMakeやMSBuildと統合できる。vcpkg.json（マニフェスト）で依存を宣言し、ビルド済みバイナリのキャッシュにも対応。Windows・Linux・macOSで使える。
  en: C++ Library Manager for Windows, Linux, and MacOS.
useCases:
  - Visual StudioのC++プロジェクトにライブラリを簡単に追加したいとき
  - CMakeプロジェクトの依存ライブラリをマニフェストで宣言したいとき
  - Windows・Linux・macOSで同じC++ライブラリ構成をそろえたいとき
links:
  website: https://vcpkg.io/
  repo: https://github.com/microsoft/vcpkg
  docs: https://learn.microsoft.com/vcpkg/
sources:
  github: microsoft/vcpkg
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - c
relations:
  alternatives:
    - conan
  pairs:
    - cmake
    - msbuild
---

### セットアップ

```sh
git clone https://github.com/microsoft/vcpkg.git
./vcpkg/bootstrap-vcpkg.sh
export VCPKG_ROOT="$PWD/vcpkg"
export PATH="$VCPKG_ROOT:$PATH"
```

### マニフェストモード

vcpkg.json を作って依存を追加

```sh
vcpkg new --application
vcpkg add port fmt
```

CMake から使う（configure 時に依存が自動でインストールされる）

```sh
cmake -B build -S . -DCMAKE_TOOLCHAIN_FILE="$VCPKG_ROOT/scripts/buildsystems/vcpkg.cmake"
cmake --build build
```

CMakeLists.txt 側

```cmake
find_package(fmt CONFIG REQUIRED)
target_link_libraries(main PRIVATE fmt::fmt)
```
