---
name:
  en: Nox
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
summary:
  ja: Pythonで書くテスト・タスク自動化ツール。noxfile.pyにセッションを関数として定義し、複数のPythonバージョンの隔離環境でテストやリントを実行する。仮想環境のバックエンドにuvも使える。toxの代替。
  en: Flexible test automation for Python.
useCases:
  - 複数のPythonバージョンでテストを自動実行したいとき
  - テストやリントの手順をPythonコードで柔軟に書きたいとき
  - 設定ファイルより条件分岐などを自由に書けるtoxの代わりが欲しいとき
links:
  website: https://nox.thea.codes/
  repo: https://github.com/wntrblm/nox
sources:
  github: wntrblm/nox
  pypi: nox
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - tox
  pairs:
    - pytest
    - uv
---

### noxfile.py の例

```python
import nox

nox.options.default_venv_backend = "uv|virtualenv"

@nox.session(python=["3.12", "3.13"])
def tests(session):
    session.install("-e", ".", "pytest")
    session.run("pytest", *session.posargs)

@nox.session
def lint(session):
    session.install("ruff")
    session.run("ruff", "check", ".")
```

### 実行

セッション一覧 / 指定して実行 / 環境を再利用して実行

```sh
nox -l
nox -s tests
nox -R -s tests -- -k smoke
```
