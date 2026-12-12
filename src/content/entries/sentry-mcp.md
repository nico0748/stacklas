---
name:
  en: Sentry MCP
aliases:
  - sentry-mcp
  - "@sentry/mcp-server"
  - mcp.sentry.dev
  - sentry mcp
category:
  main: ai
  sub: mcp-server
tags:
  - saas
  - server
  - cli
icon: si:sentry
summary:
  ja: Sentry公式のMCPサーバー。コーディングエージェントからSentryのエラー・Issue・トレース・ログを調べてデバッグに使える。ホスト型（https://mcp.sentry.dev/mcp、OAuth）が基本で、セルフホストのSentryにはSentry CLIの sentry mcp で接続する。自然言語検索系ツールはLLMのAPIキーが必要。ソースは getsentry/toolkit（旧 getsentry/sentry-mcp）で、FSL-1.1-ALv2（2年後にApache-2.0へ移行するソース公開ライセンス）。
  en: Sentry's MCP service, designed for human-in-the-loop coding agents.
links:
  website: https://mcp.sentry.dev/
  repo: https://github.com/getsentry/toolkit
sources:
  github: getsentry/toolkit
  npm: "@sentry/mcp-server"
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
    - sentry
---

### ホスト型に接続

```json
{
  "mcpServers": {
    "sentry": {
      "url": "https://mcp.sentry.dev/mcp"
    }
  }
}
```

### Sentry CLI で stdio 起動（セルフホスト向け）

CLI のログイン情報を使うのでトークン設定は不要

```sh
curl https://cli.sentry.dev/install -fsS | bash
sentry auth login
claude mcp add sentry -- sentry mcp
```

組織・プロジェクトに限定

```sh
sentry mcp acme/web
```

### Claude Code プラグイン

Sentry 調査用サブエージェントつき

```sh
claude plugin marketplace add getsentry/sentry-mcp
claude plugin install sentry-mcp@sentry-mcp
```
