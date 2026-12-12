---
name:
  en: tox
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
summary:
  ja: Pythonプロジェクトを複数のPythonバージョン・依存の組み合わせでテストするための自動化ツール。tox.toml / tox.ini / pyproject.tomlに環境を宣言的に書く。tox-uvプラグインで環境作成を高速化できる。
  en: Command line driven CI frontend and development task automation tool.
useCases:
  - Pythonライブラリを複数バージョンのPythonでテストしたいとき
  - 依存ライブラリの組み合わせごとにテスト環境を分けたいとき
  - テスト環境の定義を設定ファイルで宣言的に管理したいとき
links:
  website: https://tox.wiki/
  repo: https://github.com/tox-dev/tox
sources:
  github: tox-dev/tox
  pypi: tox
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  pairs:
    - pytest
---

### 設定（tox.toml）

```toml
env_list = ["3.13", "3.12", "lint"]

[env_run_base]
deps = ["pytest"]
commands = [["pytest", { replace = "posargs", extend = true }]]

[env.lint]
skip_install = true
deps = ["ruff"]
commands = [["ruff", "check", "."]]
```

### 実行

全環境 / 環境を指定 / 並列実行 / 環境一覧

```sh
tox
tox -e 3.13 -- -k smoke
tox p
tox list
```

uv で高速化

```sh
pip install tox-uv
```
