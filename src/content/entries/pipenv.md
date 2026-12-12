---
name:
  en: Pipenv
aliases:
  - Pipfile
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: PyPA管理のPython向け依存関係・仮想環境マネージャ。Pipfileに依存を書き、Pipfile.lockでハッシュ付きに固定し、仮想環境の作成も自動で行う。アプリケーション開発向けで、ライブラリのパッケージングは扱わない。
  en: Python Development Workflow for Humans.
useCases:
  - Pythonアプリの依存と仮想環境をまとめて管理したいとき
  - Pipfile.lockでハッシュ付きに依存を固定して再現性を高めたいとき
  - Pipenvを採用している既存のPythonプロジェクトを保守するとき
links:
  website: https://pipenv.pypa.io/
  repo: https://github.com/pypa/pipenv
sources:
  github: pypa/pipenv
  pypi: pipenv
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - poetry
    - uv
    - pdm
  depends:
    - pip
---

### 依存関係

インストール（Pipfile と仮想環境がなければ作られる）

```sh
pipenv install requests
pipenv install --dev pytest
```

ロックファイルを更新 / ロックどおりに入れる（本番・CI 向け）

```sh
pipenv lock
pipenv sync
```

依存ツリーを表示

```sh
pipenv graph
```

### 実行

仮想環境で実行 / シェルに入る

```sh
pipenv run python app.py
pipenv shell
```

Pipfile の [scripts] に書いたコマンドを実行

```toml
[scripts]
test = "pytest -q"
```

```sh
pipenv run test
```
