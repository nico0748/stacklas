---
name:
  en: autopep8
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:python/python-original.svg
summary:
  ja: pycodestyleが指摘するPEP 8違反を自動修正するPythonフォーマッタ。Blackのように全体を書き換えず、既存コードの書き方を保ったまま違反箇所だけを直すのが特徴。日本の開発者（hhatto）が作者で、Microsoft製のVS Code拡張もある。
  en: A tool that automatically formats Python code to conform to the PEP 8 style guide.
useCases:
  - 既存の Python コードの書き方を保ったまま PEP 8 違反だけ直したいとき
  - Black で全体を書き換えるほどではない古いコードを整えたいとき
  - pycodestyle の警告を自動で解消したいとき
links:
  repo: https://github.com/hhatto/autopep8
  docs: https://github.com/hhatto/autopep8#readme
sources:
  github: hhatto/autopep8
  pypi: autopep8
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
  pairs:
    - flake8
---

### 整形

ディレクトリ配下を再帰的に上書き修正

```sh
autopep8 --in-place --recursive .
```

変更内容を差分で確認

```sh
autopep8 --diff app.py
```

空白以外の修正（より踏み込んだ書き換え）も行う

```sh
autopep8 --in-place --aggressive --aggressive app.py
```

### 設定（pyproject.toml）

```toml
[tool.autopep8]
max_line_length = 120
ignore = "E501,W6"
```
