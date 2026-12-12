---
name:
  en: Context7
aliases:
  - context7
  - ctx7
  - "@upstash/context7-mcp"
  - use context7
category:
  main: ai
  sub: mcp-server
tags:
  - freemium
  - saas
  - cli
icon: si:upstash
summary:
  ja: Upstash製の、ライブラリの最新・バージョン別ドキュメントとコード例をコーディングエージェントに渡すサービス。MCPサーバー（resolve-library-id・query-docs）か、スキル＋ctx7 CLIで使い、プロンプトに「use context7」と書く。APIキーなしでも使え、無料キーで制限が緩和される。MCPサーバー・CLIはMIT、バックエンドは非公開。
  en: Up-to-date docs for AI agents.
useCases:
  - コーディングエージェントに最新のライブラリのドキュメントを参照させたいとき
  - AIが古いAPIでコードを書くのを防ぎたいとき
  - バージョン別のコード例をプロンプトに渡したいとき
links:
  website: https://context7.com/
  repo: https://github.com/upstash/context7
  docs: https://context7.com/docs/resources/all-clients
sources:
  github: upstash/context7
  npm: "@upstash/context7-mcp"
license: MIT（MCPサーバー・CLI。バックエンドはプロプライエタリ）
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - mcp
---

### セットアップ（Node.js 22.13+）

OAuth で API キーを発行し、スキル（CLI 方式）か MCP 方式を選んで登録

```sh
npx ctx7 setup            # --claude / --cursor / --opencode で対象を指定
npx ctx7 remove           # 削除
```

### MCP として手動登録

リモートサーバー + API キー（Claude Code の例）

```sh
claude mcp add --transport http context7 https://mcp.context7.com/mcp \
  --header "Authorization: Bearer YOUR_API_KEY"
```

### 使い方

プロンプトに添える / ライブラリ ID とバージョンを指定する

```text
Create a Next.js proxy that checks for a valid JWT in cookies. use context7
Implement basic authentication with Supabase. use library /supabase/supabase for API and docs.
```

### CLI

```sh
ctx7 library nextjs "middleware"
ctx7 docs /vercel/next.js "How do I set up a proxy?"
```
