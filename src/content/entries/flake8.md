---
name:
  en: Flake8
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: pycodestyle・pyflakes・mccabeをまとめたPyCQAの定番Python Linter。プラグインで拡張できる。pyproject.tomlには標準では対応せず、多くのルールはRuffで置き換え可能。
  en: The modular source code checker - pep8, pyflakes and co.
useCases:
  - Python コードの PEP 8 違反や未使用 import を検出したいとき
  - 既存の Flake8 プラグインを使った検査を続けたいとき
  - setup.cfg ベースの古い Python プロジェクトに Lint を入れたいとき
links:
  website: https://flake8.pycqa.org/
  repo: https://github.com/PyCQA/flake8
sources:
  github: PyCQA/flake8
  pypi: flake8
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - ruff
---

### 解析

カレントディレクトリを検査

```sh
flake8 .
```

構文エラーと未定義名だけを検出

```sh
flake8 . --select=E9,F63,F7,F82 --show-source
```

統計を表示

```sh
flake8 . --count --statistics
```

### 設定（.flake8 / setup.cfg / tox.ini）

```ini
[flake8]
max-line-length = 100
extend-ignore = E203
exclude = .git,__pycache__,.venv
```
