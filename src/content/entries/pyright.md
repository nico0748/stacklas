---
name:
  en: Pyright
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Microsoft製の高速なPython型チェッカー兼言語サーバー。VS CodeのPylanceの中核で、CLIはnpmまたはPyPIのラッパーから使える。
  en: Static type checker for Python.
useCases:
  - Python の型チェックを高速に CI で回したいとき
  - Pylance と同じ型チェックをコマンドラインで実行したいとき
  - エディタの言語サーバーとして Python の補完と型検査を使いたいとき
links:
  website: https://microsoft.github.io/pyright/
  repo: https://github.com/microsoft/pyright
  docs: https://microsoft.github.io/pyright/#/configuration
sources:
  github: microsoft/pyright
  npm: pyright
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - python
relations:
  alternatives:
    - ty
  pairs:
    - vscode
  depends:
    - nodejs
---

### 型チェック

npm 版で実行（PyPI 版は `pip install pyright`）

```sh
npx pyright
```

ファイル変更を監視

```sh
npx pyright --watch
```

JSON で結果を出力（CI 向け）

```sh
npx pyright --outputjson
```

### 設定（pyproject.toml）

```toml
[tool.pyright]
include = ["src"]
typeCheckingMode = "strict"
pythonVersion = "3.13"
```
