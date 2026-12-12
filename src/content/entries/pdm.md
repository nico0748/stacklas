---
name:
  en: PDM
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: si:pdm
summary:
  ja: 最新のPEP標準（PEP 621のpyproject.tomlなど）に沿ったPythonのパッケージ・依存関係マネージャ。ロックファイル、依存グループ、スクリプト実行、Pythonのインストールまで扱え、uvをインストーラとして使う設定もできる。
  en: A modern Python package and dependency manager supporting the latest PEP standards.
useCases:
  - PEP 621に沿ったpyproject.tomlでPythonの依存を管理したいとき
  - 依存グループで開発用と本番用の依存を分けてロックしたいとき
  - 標準準拠のツールを使いつつインストールにuvを使いたいとき
links:
  website: https://pdm-project.org/
  repo: https://github.com/pdm-project/pdm
sources:
  github: pdm-project/pdm
  pypi: pdm
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - uv
---

### プロジェクト

新規作成 / 依存を追加 / テスト用の開発グループに追加

```sh
pdm init
pdm add requests
pdm add -dG test pytest
```

ロックに合わせてインストール / ロックを更新

```sh
pdm install
pdm lock
```

### 実行と Python

仮想環境内で実行（pyproject.toml の [tool.pdm.scripts] も呼べる）

```sh
pdm run pytest
```

Python をインストールしてプロジェクトで使う

```sh
pdm python install 3.13
pdm use 3.13
```

### ビルドと公開

```sh
pdm build
pdm publish
```
