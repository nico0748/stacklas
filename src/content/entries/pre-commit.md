---
name:
  en: pre-commit
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:precommit
summary:
  ja: Gitのpre-commitフックを多言語で管理するフレームワーク。.pre-commit-config.yamlにフックのリポジトリを列挙すると、環境構築から実行まで自動で行う。
  en: A framework for managing and maintaining multi-language pre-commit hooks.
useCases:
  - Python など多言語のリポジトリで Git フックを管理したいとき
  - フックで使うツールの環境構築まで自動化したいとき
  - OSS で公開されているフックを設定ファイルに並べるだけで使いたいとき
links:
  website: https://pre-commit.com/
  repo: https://github.com/pre-commit/pre-commit
sources:
  github: pre-commit/pre-commit
  pypi: pre-commit
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - yaml
relations:
  alternatives:
    - husky
    - lefthook
  pairs:
    - ruff
    - git
---

### よく使うコマンド

フックを Git に登録

```sh
pre-commit install
```

全ファイルに対して実行

```sh
pre-commit run --all-files
```

フックのバージョンを更新

```sh
pre-commit autoupdate
```

### 設定（.pre-commit-config.yaml）

```yaml
repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v6.0.0
    hooks:
      - id: trailing-whitespace
      - id: end-of-file-fixer
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.17.7
    hooks:
      - id: ruff-check
        args: [--fix]
      - id: ruff-format
```
