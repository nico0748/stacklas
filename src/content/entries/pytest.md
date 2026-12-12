---
name:
  en: pytest
category:
  main: devtools
  sub: testing
tags:
  - oss
  - cli
  - framework
icon: devicon:pytest/pytest-original.svg
summary:
  ja: Pythonの定番テストフレームワーク。素のassertで書け、フィクスチャとプラグインが強力。
  en: Python testing framework.
useCases:
  - Pythonのテストを素のassertで簡潔に書きたいとき
  - フィクスチャでDBなどのテスト準備を共通化したいとき
  - パラメータを変えて同じテストを何度も回したいとき
links:
  website: https://docs.pytest.org/
  repo: https://github.com/pytest-dev/pytest
sources:
  github: pytest-dev/pytest
  pypi: pytest
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  pairs:
    - uv
    - python
---

### よく使うコマンド

名前で絞って実行

```sh
pytest -k "login and not slow"
```

最初の失敗で止める / 前回失敗分だけ

```sh
pytest -x
pytest --lf
```

print を表示

```sh
pytest -s
```

カバレッジ（pytest-cov）

```sh
pytest --cov=src --cov-report=term-missing
```
