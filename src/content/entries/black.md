---
name:
  en: Black
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: si:black
summary:
  ja: 設定項目をほぼ持たない「妥協しない」Pythonコードフォーマッタ。チーム内のスタイル議論をなくす目的で広く使われる。Ruffのformatterはほぼ互換。
  en: The uncompromising Python code formatter.
useCases:
  - Python のコードスタイルをめぐるチーム内の議論をなくしたいとき
  - PR のレビューで書式の差分を気にしたくないとき
  - 設定をほぼ持たないフォーマッタで全体を統一したいとき
links:
  website: https://black.readthedocs.io/
  repo: https://github.com/psf/black
sources:
  github: psf/black
  pypi: black
  versionScheme: calver
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - ruff
---

### 整形

上書き整形

```sh
black .
```

変更せずに差分だけ確認（CI 向け）

```sh
black --check --diff .
```

### 設定（pyproject.toml）

```toml
[tool.black]
line-length = 100
target-version = ["py312"]
```
