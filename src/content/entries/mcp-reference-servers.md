---
name:
  en: MCP Reference Servers
aliases:
  - modelcontextprotocol/servers
  - "@modelcontextprotocol/server-filesystem"
  - "@modelcontextprotocol/server-memory"
  - mcp-server-fetch
  - mcp-server-git
  - server-everything
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - server
icon: si:modelcontextprotocol
summary:
  ja: MCPプロジェクト公式のリファレンスサーバー集。Everything・Fetch・Filesystem・Git・Memory（ナレッジグラフ型の永続メモリ）・Sequential Thinking・Timeの7つで、npx または uvx で起動する。SDKの使い方を示す教材で本番用途は想定外。GitHub・Slack・PostgreSQLなど旧サーバーは servers-archived に移され、多くは各ベンダー公式サーバーに置き換わった。新規コードはApache-2.0（既存部分はMIT）。
  en: Reference implementations for the Model Context Protocol.
links:
  website: https://registry.modelcontextprotocol.io/
  repo: https://github.com/modelcontextprotocol/servers
sources:
  github: modelcontextprotocol/servers
  npm: "@modelcontextprotocol/server-filesystem"
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - python
relations:
  depends:
    - mcp
  pairs:
    - mcp-inspector
---

### 起動

TypeScript 製は npx、Python 製は uvx

```sh
npx -y @modelcontextprotocol/server-memory
npx -y @modelcontextprotocol/server-filesystem ~/Desktop ~/projects
uvx mcp-server-git
uvx mcp-server-fetch
```

### クライアントに登録

Claude Desktop などの設定（Windows は npx を `cmd /c` で包む）

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/username/Desktop"]
    },
    "git": {
      "command": "uvx",
      "args": ["mcp-server-git"]
    }
  }
}
```

Claude Code に登録

```sh
claude mcp add memory -- npx -y @modelcontextprotocol/server-memory
```
