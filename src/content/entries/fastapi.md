---
name:
  en: FastAPI
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
icon: devicon:fastapi/fastapi-original.svg
summary:
  ja: 型ヒントを活用したPythonの高速Web APIフレームワーク。OpenAPIドキュメントを自動生成し、非同期処理に対応する。
  en: Modern, fast Python web framework for APIs.
useCases:
  - Python で型ヒントを使って Web API を作りたいとき
  - OpenAPI のドキュメントを自動生成したいとき
  - 機械学習モデルを推論 API として公開したいとき
links:
  website: https://fastapi.tiangolo.com/
  repo: https://github.com/fastapi/fastapi
sources:
  github: fastapi/fastapi
  pypi: fastapi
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
    - flask
  pairs:
    - sqlalchemy
---

### よく使うコマンド

インストール（標準セット）

```sh
pip install "fastapi[standard]"
```

開発サーバー（自動リロード）

```sh
fastapi dev main.py
```

本番起動

```sh
fastapi run main.py
```

### 最小コード

Hello World

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def root():
    return {"message": "Hello"}
```
