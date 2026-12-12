---
name:
  en: ty
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:ty
summary:
  ja: Astral製のRustで書かれた超高速なPython型チェッカー兼言語サーバー。2026年12月に1.0となり安定版に。mypy・Pyrightより大幅に速い。2026年にAstralのOpenAIによる買収が発表されている。
  en: An extremely fast Python type checker and language server, written in Rust.
useCases:
  - 大規模なPythonコードベースの型チェックを高速に回したいとき
  - mypyやPyrightの実行時間がCIのボトルネックになっているとき
  - エディタでPythonの型エラー表示や補完を軽快に使いたいとき
links:
  website: https://docs.astral.sh/ty/
  repo: https://github.com/astral-sh/ty
sources:
  github: astral-sh/ty
  pypi: ty
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - python
relations:
  pairs:
    - uv
    - ruff
---

### 型チェック

インストールせずに実行

```sh
uvx ty check
```

開発依存に追加して実行

```sh
uv add --dev ty
uv run ty check src/
```

ファイル変更を監視

```sh
ty check --watch
```

### 設定（pyproject.toml）

ルールごとに重大度を変更

```toml
[tool.ty.rules]
possibly-unresolved-reference = "warn"
unused-ignore-comment = "error"
```

### 言語サーバー

エディタから起動する LSP

```sh
ty server
```
