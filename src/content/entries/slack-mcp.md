---
name:
  en: Slack MCP Server
aliases:
  - slack-mcp
  - mcp.slack.com
  - Slack Real-Time Search API
category:
  main: ai
  sub: mcp-server
tags:
  - saas
  - server
icon: devicon:slack/slack-original.svg
summary:
  ja: Slack公式のホスト型MCPサーバー（2026年2月GA）。メッセージ・ファイル・チャンネル検索、メッセージ送信・下書き、スレッド読み取り、Canvas作成・更新などをエージェントから行える。登録済みSlackアプリからOAuthで接続する（Streamable HTTPのみ）。旧リファレンス実装のSlackサーバーとは別物。
  en: Slack's hosted MCP server for search, messaging, canvases, lists and more.
useCases:
  - AIエージェントからSlackのメッセージやスレッドを検索させたいとき
  - エージェントにSlackへの投稿や下書きを任せたいとき
  - SlackのCanvasをAIに作成・更新させたいとき
links:
  docs: https://docs.slack.dev/ai/mcp-server/
license: Proprietary
platforms:
  - web
relations:
  depends:
    - mcp
---

### エンドポイント

JSON-RPC 2.0 over Streamable HTTP

```text
https://mcp.slack.com/mcp
```

### OAuth（自作クライアントの場合）

登録済み Slack アプリの client_id / client_secret でユーザートークンを取得する

```text
Authorization: https://slack.com/oauth/v2_user/authorize
Token:         https://slack.com/api/oauth.v2.user.access
Metadata:      https://mcp.slack.com/.well-known/oauth-authorization-server
```

### 主なユーザートークンスコープ

ツールごとに必要なスコープが決まっている

```text
search:read.*  chat:write  channels:history  canvases:write  lists:write  files:write
```
