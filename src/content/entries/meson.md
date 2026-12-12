---
name:
  en: Meson
aliases:
  - meson.build
  - Meson Build System
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
summary:
  ja: Python製の高速でわかりやすいビルドシステム。meson.buildに独自の簡潔なDSLでビルドを書き、Ninjaをバックエンドに使う。C/C++を中心にRust・Fortranなども扱え、GNOME・systemd・GStreamer・Mesaなどで採用されている。依存はpkg-configやWrapDBで解決する。
  en: Meson is a project to create the best possible next-generation build system.
useCases:
  - C/C++プロジェクトのビルド設定を簡潔なDSLで書きたいとき
  - Ninjaをバックエンドにネイティブコードを高速にビルドしたいとき
  - GNOMEなどMesonを採用したOSSのビルドに関わるとき
links:
  website: https://mesonbuild.com/
  repo: https://github.com/mesonbuild/meson
sources:
  github: mesonbuild/meson
  pypi: meson
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - c
  - cpp
---

### セットアップ

```sh
pip install meson ninja
```

### meson.build の例

```meson
project('hello', 'c', version : '0.1.0', default_options : ['warning_level=3'])

zlib_dep = dependency('zlib')
executable('hello', 'main.c', dependencies : zlib_dep, install : true)
```

### ビルド

構成 / ビルド / テスト / インストール

```sh
meson setup builddir --buildtype=release
meson compile -C builddir
meson test -C builddir
meson install -C builddir
```

オプションの確認・変更

```sh
meson configure builddir
meson configure builddir -Dbuildtype=debug
```
