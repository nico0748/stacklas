---
name:
  en: MCP Python SDK
aliases:
  - "mcp[cli]"
  - modelcontextprotocol/python-sdk
  - MCPServer
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - library
  - cli
icon: si:modelcontextprotocol
summary:
  ja: Model Context Protocol公式のPython実装。型ヒントとdocstringからスキーマを生成してツール・リソース・プロンプトを公開するMCPサーバーと、クライアントの両方を作れ、stdio・Streamable HTTP・SSEに対応。v2で高水準APIが MCPServer に改名（別プロジェクトのFastMCP 2.x以降とは別物）。MIT。
  en: Python implementation of the Model Context Protocol (MCP).
useCases:
  - 公式実装を使ってPythonでMCPサーバーを作りたいとき
  - PythonアプリからMCPサーバーに接続するクライアントを書きたいとき
  - Streamable HTTPで動くMCPサーバーを公開したいとき
links:
  website: https://py.sdk.modelcontextprotocol.io/
  repo: https://github.com/modelcontextprotocol/python-sdk
  docs: https://py.sdk.modelcontextprotocol.io/
sources:
  github: modelcontextprotocol/python-sdk
  pypi: mcp
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - mcp
  alternatives:
    - fastmcp
  pairs:
    - mcp-inspector
---

### インストール（Python 3.11+）

```sh
uv add "mcp[cli]"      # または pip install "mcp[cli]"
```

### サーバーを書く（server.py）

型ヒントがそのままスキーマになる

```python
from mcp.server import MCPServer

mcp = MCPServer("Demo")

@mcp.tool()
def add(a: int, b: int) -> int:
    """Add two numbers."""
    return a + b

@mcp.resource("greeting://{name}")
def greeting(name: str) -> str:
    """Greet someone by name."""
    return f"Hello, {name}!"
```

Inspector で試す / Streamable HTTP で公開

```sh
uv run mcp dev server.py
uv run mcp run server.py --transport streamable-http
```

### クライアント

URL を渡すと Streamable HTTP で接続

```python
import asyncio
from mcp import Client

async def main() -> None:
    async with Client("http://localhost:8000/mcp") as client:
        result = await client.call_tool("add", {"a": 1, "b": 2})
        print(result.structured_content)

asyncio.run(main())
```
