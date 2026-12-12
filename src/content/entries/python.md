---
name:
  en: Python
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:python/python-original.svg
summary:
  ja: 読みやすさを重視した汎用スクリプト言語。Web、データ分析、機械学習、自動化、セキュリティツールまで幅広く使われる。
  en: General-purpose language emphasizing readability.
useCases:
  - データ分析や機械学習のコードを書きたいとき
  - 日々の作業を自動化する小さなスクリプトを書きたいとき
  - セキュリティツールや検証スクリプトを手早く作りたいとき
links:
  website: https://www.python.org/
  repo: https://github.com/python/cpython
  docs: https://docs.python.org/3/
sources:
  github: python/cpython
  endoflife: python
  versionFrom: endoflife
license: PSF-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  pairs:
    - uv
    - ruff
---

### 仮想環境

仮想環境を作成して有効化

```sh
python -m venv .venv
source .venv/bin/activate
```

パッケージを入れる

```sh
python -m pip install requests
```

### 便利なワンライナー

カレントディレクトリをHTTP配信

```sh
python -m http.server 8000
```

JSONを整形

```sh
python -m json.tool data.json
```
