---
name:
  en: Pyrefly
aliases:
  - pyrefly
  - pyre
  - pyre-check
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Meta製のRustで書かれた高速なPython型チェッカー兼言語サーバー。旧Pyreの後継で2026年に1.0となり、Instagramのほか、GoogleもPytypeの後継として社内モノレポに採用した。mypy・Pyrightの設定からの移行コマンドを備える。リポジトリはpyrefly-org/pyreflyに移管済み。
  en: A fast type checker and language server for Python with powerful IDE features.
links:
  website: https://pyrefly.org/
  repo: https://github.com/pyrefly-org/pyrefly
  docs: https://pyrefly.org/en/docs/
sources:
  github: pyrefly-org/pyrefly
  pypi: pyrefly
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - python
relations:
  alternatives:
    - mypy
    - pyright
    - ty
---

### よく使うコマンド

インストール

```sh
pip install pyrefly
```

既存の mypy / Pyright 設定から pyrefly の設定を作成

```sh
pyrefly init
```

型チェック

```sh
pyrefly check
```

### 既存プロジェクトへの導入

今あるエラーを抑制コメントで黙らせてから段階的に直す

```sh
pyrefly suppress
```

型注釈を推論して追記

```sh
pyrefly infer
```
