---
name:
  en: Supabase MCP Server
aliases:
  - supabase-mcp
  - "@supabase/mcp-server-supabase"
  - mcp.supabase.com
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - saas
  - server
icon: si:supabase
summary:
  ja: Supabase公式のMCPサーバー。テーブル設計・マイグレーション、SQL実行、ログ確認、Edge Functions、型生成、ドキュメント検索などをAIツールから行える。ホスト型（https://mcp.supabase.com/mcp）にOAuthで接続し、URLで対象プロジェクト・読み取り専用・機能を絞れる。本番データにLLMをつなぐリスクがあるため公式のセキュリティ指針を読むこと。リポジトリは supabase-community から supabase/mcp へ移管。Apache-2.0。
  en: Connect your Supabase projects to Cursor, Claude, Windsurf, and other AI assistants.
links:
  website: https://supabase.com/mcp
  repo: https://github.com/supabase/mcp
  docs: https://supabase.com/docs/guides/getting-started/mcp
sources:
  github: supabase/mcp
  npm: "@supabase/mcp-server-supabase"
platforms:
  - web
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - mcp
  pairs:
    - postgresql
---

### クライアント設定（ホスト型）

接続時に Supabase へのログインを求められる

```json
{
  "mcpServers": {
    "supabase": {
      "type": "http",
      "url": "https://mcp.supabase.com/mcp"
    }
  }
}
```

### 権限を絞る

1プロジェクトに限定・読み取り専用・機能を限定

```text
https://mcp.supabase.com/mcp?project_ref=<project-ref>&read_only=true&features=database,docs
```

### Claude Code に追加

```sh
claude mcp add --transport http supabase "https://mcp.supabase.com/mcp?project_ref=<project-ref>&read_only=true"
```

### ローカル開発

Supabase CLI で起動したローカル環境にも MCP エンドポイントがある

```text
http://localhost:54321/mcp
```
