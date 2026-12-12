---
name:
  en: aiohttp
aliases:
  - aiohttp
category:
  main: web
  sub: backend
tags:
  - oss
  - library
icon: si:aiohttp
summary:
  ja: asyncio用の非同期HTTPクライアント兼サーバーフレームワーク。クライアントとしては多数のリクエストを並行処理するスクレイピングやAPI連携で、サーバーとしてはWebSocket対応の軽量Webアプリで使われる。
  en: Asynchronous HTTP client/server framework for asyncio and Python.
useCases:
  - Python で多数の HTTP リクエストを並行して送りたいとき
  - asyncio ベースで WebSocket 対応の軽量サーバーを作りたいとき
  - 非同期のスクレイピングや API 連携を書きたいとき
links:
  website: https://docs.aiohttp.org/
  repo: https://github.com/aio-libs/aiohttp
  docs: https://docs.aiohttp.org/en/stable/
sources:
  github: aio-libs/aiohttp
  pypi: aiohttp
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
    - tornado
---

### インストール

```sh
pip install aiohttp
```

### クライアント

```python
import asyncio
import aiohttp


async def main():
    async with aiohttp.ClientSession() as session:
        async with session.get("https://python.org") as resp:
            print(resp.status)
            html = await resp.text()

asyncio.run(main())
```

### サーバー

```python
from aiohttp import web


async def handle(request):
    name = request.match_info.get("name", "Anonymous")
    return web.json_response({"hello": name})

app = web.Application()
app.add_routes([web.get("/", handle), web.get("/{name}", handle)])

if __name__ == "__main__":
    web.run_app(app)
```
