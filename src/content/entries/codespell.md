---
name:
  en: codespell
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:python/python-original.svg
summary:
  ja: ソースコードやドキュメント中のよくある英単語のスペルミスを、誤記辞書に基づいて検出・修正するPython製ツール。辞書にない単語は指摘しないため誤検知が少なく、pre-commitやCIで多くのOSSが使っている。GPL-2.0ライセンス。
  en: Check code for common misspellings.
useCases:
  - コードやドキュメントの英単語のスペルミスを誤検知少なく見つけたいとき
  - OSS の CI や pre-commit でタイポを自動修正したいとき
  - コメントや README の typo を一括で直したいとき
links:
  repo: https://github.com/codespell-project/codespell
  docs: https://github.com/codespell-project/codespell#readme
sources:
  github: codespell-project/codespell
  pypi: codespell
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - typos
    - cspell
  pairs:
    - pre-commit
---

### よく使うコマンド

カレントディレクトリ以下を検査

```sh
codespell
```

見つかったミスを自動修正

```sh
codespell -w
```

特定の単語を無視

```sh
codespell -L crate,te
```

### 設定（pyproject.toml）

```toml
[tool.codespell]
skip = "*.lock,./node_modules"
ignore-words-list = "crate,te"
```
