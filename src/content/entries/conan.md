---
name:
  en: Conan
aliases:
  - conan.io
  - conanfile
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: si:conan
summary:
  ja: Python製の分散型C/C++パッケージマネージャ。conanfile.txt／conanfile.pyに依存を書き、ConanCenterのビルド済みバイナリ（なければソースからビルド）を取得してCMakeなどのビルドシステムに渡す。プロファイルでコンパイラや設定ごとのバイナリを管理できる。現行はConan 2系。
  en: The open-source C and C++ package manager.
useCases:
  - C/C++プロジェクトでサードパーティライブラリの依存を管理したいとき
  - ビルド済みバイナリを使ってC++ライブラリの導入を速くしたいとき
  - コンパイラや設定ごとにC++のバイナリを使い分けたいとき
links:
  website: https://conan.io/
  repo: https://github.com/conan-io/conan
  docs: https://docs.conan.io/2/
sources:
  github: conan-io/conan
  pypi: conan
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - cpp
  - c
relations:
  pairs:
    - cmake
---

### セットアップ

```sh
pip install conan
conan profile detect --force
```

### conanfile.txt

```ini
[requires]
zlib/1.3.1

[generators]
CMakeDeps
CMakeToolchain
```

### 依存を入れて CMake でビルド

```sh
conan install . --output-folder=build --build=missing
cd build
cmake .. -DCMAKE_TOOLCHAIN_FILE=conan_toolchain.cmake -DCMAKE_BUILD_TYPE=Release
cmake --build .
```

自作パッケージを作ってローカルキャッシュに入れる

```sh
conan create .
```
