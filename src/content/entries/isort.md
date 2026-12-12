---
name:
  en: isort
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Pythonのimport文をアルファベット順に並べ、標準ライブラリ・サードパーティ・自プロジェクトのセクションに分けて整理するツール。profile = "black" でBlackと共存でき、同等の機能はRuffのIルール（--select I）にもある。
  en: A Python utility / library to sort imports alphabetically and automatically separate them into sections and by type.
useCases:
  - Python の import 文をセクションごとに自動で並べ替えたいとき
  - Black と共存させて import の順序も統一したいとき
  - Ruff に移行せず既存の isort 設定を使い続けたいとき
links:
  website: https://pycqa.github.io/isort/
  repo: https://github.com/PyCQA/isort
  docs: https://pycqa.github.io/isort/docs/configuration/options.html
sources:
  github: PyCQA/isort
  pypi: isort
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - ruff
  pairs:
    - black
    - pre-commit
---

### 並べ替え

プロジェクト全体の import を整列

```sh
isort .
```

変更せずに差分だけ確認（CI 向け）

```sh
isort --check-only --diff .
```

### 設定（pyproject.toml）

Black と同じ折り返しルールに合わせる

```toml
[tool.isort]
profile = "black"
known_first_party = ["myapp"]
```

### 個別に除外

特定の行を並べ替え対象から外す

```python
import sys  # isort: skip
```
