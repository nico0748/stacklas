---
name:
  en: D
  ja: D 言語
aliases:
  - dlang
  - D言語
  - DMD
  - LDC
category:
  main: languages
  sub: language
tags:
  - oss
icon: si:d
summary:
  ja: Walter Brightが開発したC/C++系の静的型付きコンパイル言語。GC付きでスクリプト言語のように書ける一方、ポインタや@nogcによる低レベルな記述もでき、コンパイル時関数実行（CTFE）とテンプレートによるメタプログラミングが強力。公式のDMDのほか、LLVMベースのLDCとGCCに同梱のGDCがあり、2026年11月にDMD 2.114.0が出ている。
  en: A general-purpose systems language with C-like syntax, static typing and powerful compile-time features.
useCases:
  - スクリプト言語のように書きつつネイティブの速度が欲しいとき
  - コンパイル時関数実行やテンプレートで強力なメタプログラミングをしたいとき
  - GCも低レベルなポインタ操作も使い分けて開発したいとき
links:
  website: https://dlang.org/
  repo: https://github.com/dlang/dmd
  docs: https://dlang.org/spec/spec.html
sources:
  github: dlang/dmd
version: 2.114.0
license: BSL-1.0
platforms:
  - linux
  - macos
  - windows
languages:
  - dlang
relations:
  alternatives:
    - go
---

### インストールと確認

公式のインストールスクリプトで ~/dlang に入れて有効化（dmd / ldc / gdc を選べる）

```sh
curl -fsS https://dlang.org/install.sh | bash -s ldc
source ~/dlang/ldc-*/activate
```

バージョン確認

```sh
dmd --version
ldc2 --version
```

### 実行とビルド

スクリプトのようにすぐ実行

```sh
rdmd app.d
```

最適化してビルド（配布用は LDC が速いコードを出す）

```sh
dmd -O -release -inline app.d
ldc2 -O3 -release app.d
```

unittest を実行

```sh
rdmd -unittest app.d
```

### dub でプロジェクト管理

プロジェクトの作成・実行・テスト

```sh
dub init -n myapp
dub run
dub test
```

依存パッケージ（code.dlang.org）を追加してリリースビルド

```sh
dub add vibe-d
dub build --build=release --compiler=ldc2
```
