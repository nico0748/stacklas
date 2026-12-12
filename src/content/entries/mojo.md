---
name:
  en: Mojo
aliases:
  - Mojo🔥
  - mojo-lang
category:
  main: languages
  sub: language
tags:
  - oss
summary:
  ja: Modular 社が開発する、Python に似た構文で CPU・GPU 向けの高速なコードを書けるシステムプログラミング言語。静的型・所有権・コンパイル時メタプログラミング・SIMD を備え、Python のモジュールをそのまま呼び出せる。AI 推論フレームワーク MAX の GPU カーネル実装などに使われ、2026年8月に 1.0 に到達してコンパイラもオープンソース化された。
  en: A Pythonic systems programming language for high-performance CPU and GPU code.
useCases:
  - Pythonに近い書き方でCPUやGPUの高速なコードを書きたいとき
  - AI推論のGPUカーネルを自分で最適化したいとき
  - 既存のPythonコードを少しずつ高速化したいとき
links:
  website: https://mojolang.org/
  repo: https://github.com/modular/modular
  docs: https://mojolang.org/docs/manual/
sources:
  github: modular/modular
  pypi: mojo
  versionFrom: pypi
platforms:
  - linux
  - macos
languages:
  - mojo
relations:
  pairs:
    - python
    - uv
    - pixi
  alternatives:
    - rust
    - julia
---

### インストール（uv / pixi）

uv のプロジェクトに追加する

```sh
uv init hello && cd hello
uv add mojo
uv run mojo --version
```

pixi で Modular のチャンネルから入れる

```sh
pixi init hello -c https://conda.modular.com/max/ -c conda-forge
cd hello
pixi add mojo
pixi run mojo --version
```

### 実行・ビルド・REPL

```sh
mojo run hello.mojo          # コンパイルしてすぐ実行（mojo hello.mojo でも可）
mojo build hello.mojo -o hello
./hello
mojo                         # REPL を起動
```

### 整形・ドキュメント・パッケージ

```sh
mojo format src/             # 公式スタイルに整形
mojo doc mylib/ -o api.json  # docstring から API ドキュメント（JSON）を生成
mojo precompile mylib/ -o mylib.mojopkg   # パッケージを事前コンパイル
```
