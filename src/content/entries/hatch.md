---
name:
  en: Hatch
aliases:
  - hatchling
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
summary:
  ja: PyPA管理のPythonプロジェクト管理ツール。pyproject.tomlを中心に、複数の環境（テスト用・ドキュメント用など）とスクリプト、テストマトリクス、ビルド・公開、バージョン更新、Python本体のインストールまで扱える。ビルドバックエンドのhatchlingは他のツールからも広く使われている。
  en: Modern, extensible Python project management.
useCases:
  - テスト用やドキュメント用など複数のPython環境を使い分けたいとき
  - 複数のPythonバージョンでテストマトリクスを回したいとき
  - PythonライブラリのビルドからPyPI公開までを1つのツールで行いたいとき
links:
  website: https://hatch.pypa.io/
  repo: https://github.com/pypa/hatch
sources:
  github: pypa/hatch
  pypi: hatch
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - poetry
    - pdm
    - uv
    - tox
---

### プロジェクト

新規作成 / ビルド / PyPI に公開

```sh
hatch new myproj
hatch build
hatch publish
```

バージョンを上げる

```sh
hatch version minor
```

### 環境とスクリプト

pyproject.toml に環境とスクリプトを定義

```toml
[tool.hatch.envs.default]
dependencies = ["httpx"]

[tool.hatch.envs.default.scripts]
serve = "python -m myproj {args}"
```

環境内で実行 / シェルに入る

```sh
hatch run serve
hatch shell
```

テスト・フォーマットの組み込みコマンド

```sh
hatch test
hatch fmt
```
