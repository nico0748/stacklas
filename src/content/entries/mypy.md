---
name:
  en: mypy
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Pythonの型ヒントを静的に検査する元祖の型チェッカー。段階的型付けに対応し、プラグインやデーモンモード（dmypy）も備える。
  en: Optional static typing for Python.
useCases:
  - Python の型ヒントを静的に検査して型エラーを防ぎたいとき
  - 型ヒントのない既存コードに段階的に型を導入したいとき
  - Django などのプラグインを使って型チェックを補強したいとき
links:
  website: https://www.mypy-lang.org/
  repo: https://github.com/python/mypy
  docs: https://mypy.readthedocs.io/
sources:
  github: python/mypy
  pypi: mypy
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - pyright
    - ty
---

### 型チェック

ディレクトリ全体を検査

```sh
mypy .
```

厳格モードで検査

```sh
mypy --strict src/
```

不足している型スタブをインストール

```sh
mypy --install-types --non-interactive .
```

### 設定（pyproject.toml）

```toml
[tool.mypy]
python_version = "3.13"
strict = true
ignore_missing_imports = true
```

### デーモンで高速化

```sh
dmypy run -- src/
```
