---
name:
  en: YAPF
aliases:
  - yapf
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:python/python-original.svg
summary:
  ja: GoogleのエンジニアによるPythonフォーマッタ（Googleの公式製品ではない）。pep8・google・facebookなどの基本スタイルから細かく調整でき、clang-formatの手法で最も読みやすい整形を探索する。2024年11月の0.43.0以降リリースが止まっており、新規ではBlackやRuffが選ばれることが多い。
  en: A formatter for Python files.
links:
  repo: https://github.com/google/yapf
  docs: https://github.com/google/yapf#readme
sources:
  github: google/yapf
  pypi: yapf
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - black
    - ruff
---

### 整形

ディレクトリ配下を再帰的に上書き整形

```sh
yapf -i -r src/
```

差分だけ表示

```sh
yapf --diff -r src/
```

### 設定（pyproject.toml）

```toml
[tool.yapf]
based_on_style = "google"
column_limit = 100
```

### 一部だけ整形しない

```python
# yapf: disable
MATRIX = [
    1, 0,
    0, 1,
]
# yapf: enable
```
