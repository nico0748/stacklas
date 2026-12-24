---
name:
  en: pip
aliases:
  - pip3
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:pypi/pypi-original.svg
summary:
  ja: Python標準のパッケージインストーラ（PyPA）。PyPIなどからパッケージを入れる基本ツールで、仮想環境（venv）と組み合わせて使う。ロックファイルやプロジェクト管理の機能はないため、それらが必要ならuv・Poetry・PDMなどを使う。
  en: The Python package installer.
useCases:
  - PyPIからPythonパッケージを手早くインストールしたいとき
  - venvで作った仮想環境にrequirements.txtの依存を入れたいとき
  - 追加ツールなしで標準の仕組みだけでPythonの依存を入れたいとき
links:
  website: https://pip.pypa.io/
  repo: https://github.com/pypa/pip
sources:
  github: pypa/pip
  pypi: pip
  versionScheme: calver
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - uv
---

### 仮想環境と組み合わせる

venv を作って有効化

```sh
python -m venv .venv
source .venv/bin/activate
```

### インストール

パッケージ / requirements.txt / 編集可能モードで自分のプロジェクト

```sh
python -m pip install requests
python -m pip install -r requirements.txt
python -m pip install -e .
```

### 確認と書き出し

インストール済みを書き出す / 更新可能なものを表示

```sh
python -m pip freeze > requirements.txt
python -m pip list --outdated
```
