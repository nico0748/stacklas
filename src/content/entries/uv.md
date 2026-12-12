---
name:
  en: uv
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: si:uv
summary:
  ja: Astral製のRustで書かれた高速なPythonパッケージ・プロジェクトマネージャ。pip・venv・pyenv・pipxの役割をまとめて扱える。
  en: Extremely fast Python package and project manager.
useCases:
  - Pythonの依存インストールや仮想環境の作成を高速にしたいとき
  - pip・pyenv・pipxの役割を1つのツールにまとめたいとき
  - CIでPythonの環境構築にかかる時間を短縮したいとき
links:
  website: https://docs.astral.sh/uv/
  repo: https://github.com/astral-sh/uv
sources:
  github: astral-sh/uv
  pypi: uv
platforms:
  - linux
  - macos
  - windows
languages:
  - python
---

### プロジェクト

新規作成

```sh
uv init myproj
```

依存を追加 / 開発依存を追加

```sh
uv add requests
uv add --dev pytest
```

ロックに合わせて同期

```sh
uv sync
```

プロジェクト環境で実行

```sh
uv run pytest
```

### Python とツール

Python をインストール / 固定

```sh
uv python install 3.13
uv python pin 3.13
```

CLIツールを一時実行（pipx相当）

```sh
uvx ruff check .
```

CLIツールをインストール

```sh
uv tool install ruff
```
