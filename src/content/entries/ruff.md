---
name:
  en: Ruff
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:ruff
summary:
  ja: Astral製のRustで書かれた超高速Python Linter兼Formatter。Flake8・isort・Blackなどの役割を1つで置き換える。
  en: Extremely fast Python linter and formatter.
links:
  website: https://docs.astral.sh/ruff/
  repo: https://github.com/astral-sh/ruff
sources:
  github: astral-sh/ruff
  pypi: ruff
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  pairs:
    - uv
---

### よく使うコマンド

Lint と自動修正

```sh
ruff check .
ruff check . --fix
```

整形

```sh
ruff format .
```

import の並べ替えだけ

```sh
ruff check --select I --fix .
```
