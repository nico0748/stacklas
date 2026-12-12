---
name:
  en: python-dotenv
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - library
  - cli
summary:
  ja: .env ファイルのキーと値を読み込んで環境変数に設定する Python ライブラリ。load_dotenv() の一行で使え、dict として読む dotenv_values()、変数の展開、CLI（dotenv run / set / list）を備える。Django・Flask・FastAPI の設定で広く使われ、pydantic-settings も .env の読み込みに利用する。.env は平文なので Git にコミットしない。BSD-3-Clause。
  en: Reads key-value pairs from a .env file and sets them as environment variables.
useCases:
  - Python アプリで .env の値を環境変数として読み込みたいとき
  - Django や Flask の開発環境で設定をコードから分けたいとき
  - dotenv run で .env を読み込んでコマンドを実行したいとき
links:
  repo: https://github.com/theskumar/python-dotenv
  docs: https://saurabh-kumar.com/python-dotenv/
sources:
  github: theskumar/python-dotenv
  pypi: python-dotenv
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - dotenvx
  pairs:
    - django
    - fastapi
security:
  caution: false
---

### コードから読み込む

```python
import os
from dotenv import load_dotenv, dotenv_values

load_dotenv()  # 呼び出し元から上位へ .env を探して読む（既存の環境変数は上書きしない）
print(os.environ["API_KEY"])

config = dotenv_values(".env.local")  # 環境変数には入れず dict で受け取る
```

### CLI

```sh
pip install "python-dotenv[cli]"
dotenv set API_KEY xxxx
dotenv list
dotenv run -- python app.py
```
