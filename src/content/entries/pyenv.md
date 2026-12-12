---
name:
  en: pyenv
category:
  main: devtools
  sub: version-manager
tags:
  - oss
  - cli
summary:
  ja: 複数のPythonバージョンをインストール・切り替えるツール。プロジェクトごとに.python-versionでバージョンを固定できる。
  en: Simple Python version management.
useCases:
  - 複数のPythonバージョンを同じマシンに入れて切り替えたいとき
  - .python-versionでプロジェクトのPythonバージョンを固定したいとき
  - 新しいPythonで既存コードの動作を確認したいとき
links:
  repo: https://github.com/pyenv/pyenv
sources:
  github: pyenv/pyenv
platforms:
  - linux
  - macos
languages:
  - python
relations:
  alternatives:
    - uv
---

### よく使うコマンド

インストール可能なバージョン

```sh
pyenv install --list | grep " 3\.1"
```

インストール

```sh
pyenv install 3.13
```

このディレクトリで使うバージョン

```sh
pyenv local 3.13
```

全体のデフォルト

```sh
pyenv global 3.13
```

現在のバージョン

```sh
pyenv version
```
