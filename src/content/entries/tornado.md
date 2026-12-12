---
name:
  en: Tornado
aliases:
  - tornadoweb
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
summary:
  ja: FriendFeedで生まれたPythonのWebフレームワーク兼非同期ネットワークライブラリ。ノンブロッキングI/Oで多数の長時間接続（ロングポーリング・WebSocket）を扱うのが得意で、Jupyter Serverなどの基盤にも使われている。
  en: A Python web framework and asynchronous networking library.
useCases:
  - Python で多数の WebSocket やロングポーリング接続を捌きたいとき
  - 非同期ネットワーク処理を Python のサーバーに組み込みたいとき
  - Jupyter Server などの Tornado 製ソフトを拡張したいとき
links:
  website: https://www.tornadoweb.org/
  repo: https://github.com/tornadoweb/tornado
  docs: https://www.tornadoweb.org/en/stable/
sources:
  github: tornadoweb/tornado
  pypi: tornado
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
---

### インストール

```sh
pip install tornado
```

### アプリ

```python
import asyncio
import tornado


class MainHandler(tornado.web.RequestHandler):
    def get(self):
        self.write({"hello": "world"})


async def main():
    app = tornado.web.Application([(r"/", MainHandler)])
    app.listen(8888)
    await asyncio.Event().wait()


if __name__ == "__main__":
    asyncio.run(main())
```

### WebSocket

```python
class EchoHandler(tornado.websocket.WebSocketHandler):
    def on_message(self, message):
        self.write_message(f"echo: {message}")
```
