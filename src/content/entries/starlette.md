---
name:
  en: Starlette
aliases:
  - starlette
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
summary:
  ja: Python製の軽量なASGIフレームワーク／ツールキット。ルーティング・WebSocket・バックグラウンドタスク・ミドルウェアを備え、FastAPIの土台になっている。uvicornなどのASGIサーバーで動かす。リポジトリはencode/starletteからKludex/starletteへ移った。
  en: The little ASGI framework that shines.
useCases:
  - Python で最小限の ASGI アプリや WebSocket サーバーを書きたいとき
  - FastAPI の内部の仕組みを理解しつつ薄い構成で作りたいとき
  - 独自の Python Web フレームワークの土台を用意したいとき
links:
  website: https://starlette.dev/
  repo: https://github.com/Kludex/starlette
  docs: https://starlette.dev/
sources:
  github: Kludex/starlette
  pypi: starlette
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  pairs:
    - fastapi
---

### インストール

```sh
pip install starlette uvicorn
```

### アプリ

```python
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Route


async def homepage(request):
    return JSONResponse({"hello": "world"})


async def user(request):
    return JSONResponse({"id": request.path_params["user_id"]})


app = Starlette(debug=True, routes=[
    Route("/", homepage),
    Route("/users/{user_id:int}", user),
])
```

### 起動

```sh
uvicorn main:app --reload
```
