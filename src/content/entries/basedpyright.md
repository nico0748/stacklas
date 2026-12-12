---
name:
  en: basedpyright
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Microsoft製Pyrightのコミュニティフォーク。より厳しいチェックモード、既存エラーを記録して新規分だけ報告するベースライン機能、Pylance限定だった一部のエディタ機能を言語サーバーとして提供する。PyPIからNode.jsなしで導入でき、Neovimなど VS Code 以外のエディタでよく使われる。
  en: Pyright fork with various type checking improvements, pylance features and more.
useCases:
  - Neovim などで Pylance 相当の Python 言語サーバーを使いたいとき
  - 既存の型エラーを棚上げして新しいエラーだけ検出したいとき
  - Node.js を入れずに pip で型チェッカーを導入したいとき
links:
  website: https://docs.basedpyright.com/
  repo: https://github.com/DetachHead/basedpyright
sources:
  github: DetachHead/basedpyright
  pypi: basedpyright
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - python
relations:
  alternatives:
    - pyright
    - mypy
    - ty
---

### よく使うコマンド

開発依存として追加（Node.js 不要）

```sh
uv add --dev basedpyright
```

型チェック

```sh
basedpyright
```

現在のエラーをベースラインに記録し、以降は新しいエラーだけを報告

```sh
basedpyright --writebaseline
```

### 設定（pyproject.toml）

```toml
[tool.basedpyright]
typeCheckingMode = "recommended"
pythonVersion = "3.13"
```
