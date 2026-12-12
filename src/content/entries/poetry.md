---
name:
  en: Poetry
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:poetry/poetry-original.svg
summary:
  ja: Pythonの依存管理とパッケージングをpyproject.tomlとpoetry.lockでまとめて扱うツール。2.0でPEP 621の[project]テーブルに対応し、`poetry shell`はプラグインに分離された。新規プロジェクトでは高速なuvも有力な選択肢。
  en: Python packaging and dependency management made easy.
useCases:
  - Pythonライブラリの依存管理からPyPI公開までをまとめて行いたいとき
  - poetry.lockでチーム全員の依存バージョンをそろえたいとき
  - Poetryで管理されている既存のPythonプロジェクトを保守するとき
links:
  website: https://python-poetry.org/
  repo: https://github.com/python-poetry/poetry
sources:
  github: python-poetry/poetry
  pypi: poetry
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - uv
    - pdm
---

### プロジェクト

インストール（pipx 経由が推奨）/ 新規作成

```sh
pipx install poetry
poetry new myproj
```

依存を追加 / 開発用グループに追加

```sh
poetry add requests
poetry add --group dev pytest
```

ロックに合わせてインストール / ロックを更新

```sh
poetry install
poetry lock
```

### 実行とビルド

仮想環境内で実行 / 有効化（2.x）

```sh
poetry run pytest
eval $(poetry env activate)
```

ビルドと公開

```sh
poetry build
poetry publish
```
