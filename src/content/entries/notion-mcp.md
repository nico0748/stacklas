---
name:
  en: Notion MCP
aliases:
  - Remote Notion MCP
  - notion-mcp-server
  - "@notionhq/notion-mcp-server"
  - mcp.notion.com
category:
  main: ai
  sub: mcp-server
tags:
  - saas
  - server
icon: si:notion
summary:
  ja: Notion公式のホスト型MCPサーバー。https://mcp.notion.com/mcp にOAuthで接続し、ユーザーの権限でワークスペース検索、Markdownでのページ読み書き、データベース操作をエージェントから行える。旧ローカル版（@notionhq/notion-mcp-server、MIT）は積極保守されておらず、リモート版が推奨。
  en: Notion's official hosted MCP server.
useCases:
  - AIエージェントからNotionのページを検索・編集させたいとき
  - Notionのデータベースをエージェントに更新させたいとき
  - サーバーを立てずにOAuthだけでNotionをAIにつなぎたいとき
links:
  website: https://developers.notion.com/docs/mcp
  repo: https://github.com/makenotion/notion-mcp-server
  docs: https://developers.notion.com/guides/mcp/get-started-with-mcp
license: Proprietary（ホスト型。旧ローカル版はMIT）
platforms:
  - web
relations:
  depends:
    - mcp
---

### Claude Code に追加

追加後に `/mcp` を実行して OAuth 認証する

```sh
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

### 他のクライアント（Streamable HTTP）

```json
{
  "mcpServers": {
    "notion": {
      "url": "https://mcp.notion.com/mcp"
    }
  }
}
```

### リモート非対応のクライアント

mcp-remote で stdio にブリッジする

```json
{
  "mcpServers": {
    "notion": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mcp.notion.com/mcp"]
    }
  }
}
```
