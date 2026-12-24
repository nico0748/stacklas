---
name:
  en: Sanic
aliases:
  - sanic
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: si:sanic
summary:
  ja: async/awaitで書くPythonの高速なWebサーバー兼フレームワーク。ASGIサーバーを別に用意せず自前のサーバーで本番運用でき、マルチワーカー・WebSocket・ストリーミングを標準で扱える。
  en: Build fast. Run fast.
useCases:
  - ASGI サーバーを別に用意せず非同期な Python の API を本番運用したいとき
  - Python で WebSocket やストリーミングを扱うサーバーを書きたいとき
  - マルチワーカーで Python の Web サーバーを手軽にスケールさせたいとき
links:
  website: https://sanic.dev/
  repo: https://github.com/sanic-org/sanic
  docs: https://sanic.dev/en/guide/
sources:
  github: sanic-org/sanic
  pypi: sanic
  versionScheme: calver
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
    - fastapi
    - flask
---

### インストール

```sh
pip install sanic
```

### アプリ

`server.py`

```python
from sanic import Sanic
from sanic.response import json

app = Sanic("MyApp")


@app.get("/")
async def hello(request):
    return json({"hello": "world"})
```

### 起動

開発モード（自動リロード・デバッグ）

```sh
sanic server:app --dev
```

本番（ワーカー数を指定）

```sh
sanic server:app --host=0.0.0.0 --port=8000 --workers=4
```
