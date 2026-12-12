---
name:
  en: FastMCP
aliases:
  - fastmcp
  - jlowin/fastmcp
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - framework
  - cli
summary:
  ja: MCPサーバー・クライアントをPythonで手早く作るフレームワーク。関数にデコレータを付けるだけでスキーマ生成・検証・認証・トランスポートを処理し、CLIで実行・テスト・Claude Code等への登録もできる。v1は公式Python SDKに取り込まれ、現行版はPrefectが開発。npm の fastmcp は別プロジェクト。Apache-2.0。
  en: The fast, Pythonic way to build MCP servers and clients.
useCases:
  - Pythonの関数にデコレータを付けるだけでMCPサーバーを作りたいとき
  - 作ったMCPサーバーをCLIでテストしてClaude Codeに登録したいとき
  - 認証付きのMCPサーバーを手早く公開したいとき
links:
  website: https://gofastmcp.com/
  repo: https://github.com/PrefectHQ/fastmcp
sources:
  github: PrefectHQ/fastmcp
  pypi: fastmcp
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  pairs:
    - mcp
    - mcp-inspector
---

### サーバーを書く

`server.py`

```python
from fastmcp import FastMCP

mcp = FastMCP("Demo")

@mcp.tool
def add(a: int, b: int) -> int:
    """Add two numbers"""
    return a + b

if __name__ == "__main__":
    mcp.run()
```

### 実行と確認

stdio / HTTP で起動

```sh
uv add fastmcp
fastmcp run server.py
fastmcp run server.py --transport http --port 8000
```

ツール一覧・呼び出し、MCP Inspector で確認

```sh
fastmcp list server.py
fastmcp call server.py add a=1 b=2
fastmcp dev inspector server.py
```

### クライアントへ登録

Claude Code / Claude Desktop / Cursor に登録

```sh
fastmcp install claude-code server.py --with pandas
fastmcp install claude-desktop server.py
fastmcp install cursor server.py
```
