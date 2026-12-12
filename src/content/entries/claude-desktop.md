---
name:
  en: Claude Desktop
aliases:
  - Claude for Desktop
  - Claude app
  - Claude アプリ
category:
  main: ai
  sub: chat-ui
tags:
  - gui
  - freemium
icon: devicon:claude/claude-original.svg
summary:
  ja: AnthropicのClaude公式デスクトップアプリ（macOS・Windows）。Web・モバイル版と同じチャット、プロジェクト、アーティファクトに加え、ローカルのMCPサーバーを最初に扱えたクライアントで、設定ファイルかワンクリックで入るデスクトップ拡張（.mcpb）でファイル・DB・社内ツールなどにつなげる。ローカルのファイルを扱って作業を進めるCowork、Claude Codeの画面も同じアプリから使える。無料プランと有料プランがあり、プロプライエタリ。
  en: Claude's official desktop app for macOS and Windows.
useCases:
  - ローカルのMCPサーバーをつないでClaudeにファイルや社内ツールを扱わせたいとき
  - Claudeのプロジェクトやアーティファクトをデスクトップで使いたいとき
  - 手元のファイルを使った作業をClaudeに任せたいとき
links:
  website: https://claude.ai/download
  docs: https://support.claude.com/
license: Proprietary
platforms:
  - macos
  - windows
relations:
  depends:
    - mcp
  pairs:
    - claude-code
---

### インストール

macOS は Homebrew でも入る

```sh
brew install --cask claude
```

### ローカル MCP サーバーを追加

設定ファイルの場所（設定 → 開発者 → 設定を編集 からも開ける）

```text
macOS:   ~/Library/Application Support/Claude/claude_desktop_config.json
Windows: %APPDATA%\Claude\claude_desktop_config.json
```

stdio サーバーを登録して、アプリを再起動

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/me/Documents"]
    }
  }
}
```

### デスクトップ拡張

.mcpb ファイルをダブルクリック、または 設定 → 拡張機能 からインストール

```text
設定 → 拡張機能 → 拡張機能を参照
```
