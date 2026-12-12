---
name:
  en: Litestar
aliases:
  - litestar
  - Starlite
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
summary:
  ja: 型ヒントを中心に設計されたPythonのASGIフレームワーク（旧Starlite）。入力検証・シリアライズ（msgspec/Pydantic/attrs）・OpenAPI生成・依存性注入・DTO・SQLAlchemy連携などを標準で備え、FastAPIの代替として使われる。
  en: Effortlessly build performant APIs.
links:
  website: https://litestar.dev/
  repo: https://github.com/litestar-org/litestar
  docs: https://docs.litestar.dev/
sources:
  github: litestar-org/litestar
  pypi: litestar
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
pip install 'litestar[standard]'
```

### アプリ

`app.py`

```python
from litestar import Litestar, get


@get("/")
async def index() -> str:
    return "Hello, world!"


@get("/books/{book_id:int}")
async def get_book(book_id: int) -> dict[str, int]:
    return {"book_id": book_id}


app = Litestar([index, get_book])
```

### 起動

```sh
litestar run --reload
```

OpenAPI ドキュメントは `/schema` で見られる
