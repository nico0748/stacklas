---
name:
  en: MCP Inspector
aliases:
  - "@modelcontextprotocol/inspector"
  - mcp-inspector
  - mcpdo
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - cli
  - gui
icon: si:modelcontextprotocol
summary:
  ja: MCP公式のサーバー検証・デバッグツール。Web UI・CLI・TUIでツール/リソース/プロンプトの一覧や呼び出しを試せる。v2で構成が刷新（プロキシ廃止、ポート6274のみ、サーバー一覧は ~/.mcp-inspector/mcp.json）。v1は2027年1月1日でサポート終了。ライセンスはMITからApache-2.0へ移行中。
  en: Visual testing tool for MCP servers.
useCases:
  - 自作のMCPサーバーのツールを手動で呼び出して確認したいとき
  - MCPサーバーの不具合をクライアントなしでデバッグしたいとき
  - CLIでMCPサーバーの動作確認を自動化したいとき
links:
  website: https://modelcontextprotocol.io/docs/tools/inspector
  repo: https://github.com/modelcontextprotocol/inspector
sources:
  github: modelcontextprotocol/inspector
  npm: "@modelcontextprotocol/inspector"
license: Apache-2.0 / MIT
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - nodejs
  pairs:
    - mcp
---

### 起動

Web UI（http://localhost:6274）でローカルの stdio サーバーを検査

```sh
npx @modelcontextprotocol/inspector node build/index.js
npx @modelcontextprotocol/inspector -e API_KEY=xxx -- uv run server.py
```

TUI

```sh
npx @modelcontextprotocol/inspector --tui
```

### CLI（スクリプト・CI 向け）

ツール一覧 / ツール呼び出し

```sh
npx @modelcontextprotocol/inspector --cli node build/index.js --method tools/list
npx @modelcontextprotocol/inspector --cli node build/index.js \
  --method tools/call --tool-name mytool --tool-arg key=value
```

リモート（Streamable HTTP）サーバー

```sh
npx @modelcontextprotocol/inspector --cli https://example.com/mcp --method tools/list \
  --header "Authorization: Bearer $TOKEN"
```

### 設定ファイル

mcpServers 形式のファイルからサーバーを選ぶ

```sh
npx @modelcontextprotocol/inspector --config ./mcp.json --server everything
```

旧 v1 を使い続ける場合

```sh
npx @modelcontextprotocol/inspector@v1-latest
```
