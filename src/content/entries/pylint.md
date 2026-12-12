---
name:
  en: Pylint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Python向けの多機能な静的解析ツール。型推論を使った深いチェックやコードスメル検出、スコア表示が特徴。速度ではRuffに劣る。GPL-2.0ライセンス。
  en: Static code analyser for Python.
useCases:
  - Python コードのコードスメルや設計上の問題を深く検出したいとき
  - 型推論を使った細かいチェックで潜在的なバグを見つけたいとき
  - コード品質をスコアで把握して改善を追いたいとき
links:
  website: https://pylint.readthedocs.io/
  repo: https://github.com/pylint-dev/pylint
sources:
  github: pylint-dev/pylint
  pypi: pylint
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - ruff
    - flake8
---

### 解析

パッケージを解析

```sh
pylint mypkg/
```

特定のメッセージを無効化

```sh
pylint --disable=missing-module-docstring,too-few-public-methods mypkg/
```

### 設定

TOML 形式の設定ファイルを生成（pylintrc.toml は自動で読み込まれる）

```sh
pylint --generate-toml-config > pylintrc.toml
```

pyproject.toml に書く場合

```toml
[tool.pylint.format]
max-line-length = 100
```
