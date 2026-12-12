---
name:
  en: Chrome DevTools MCP
aliases:
  - chrome-devtools-mcp
  - Chrome DevTools for agents
  - chrome-devtools CLI
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - cli
  - server
icon: devicon:chrome/chrome-original.svg
summary:
  ja: Chrome DevToolsチーム公式の、コーディングエージェントに実際のChromeを操作・調査させるMCPサーバー兼CLI。Puppeteerによる操作に加え、パフォーマンストレース、ネットワーク・コンソール確認、スクリーンショットなどを提供する。使用統計の送信が既定で有効（--no-usage-statistics で無効化）。Apache-2.0。
  en: Chrome DevTools for coding agents, as an MCP server and CLI.
useCases:
  - コーディングエージェントに実際のChromeで画面を確認させたいとき
  - AIにパフォーマンストレースを取らせて遅い原因を調べたいとき
  - コンソールエラーやネットワーク通信をAIに確認させたいとき
links:
  repo: https://github.com/ChromeDevTools/chrome-devtools-mcp
  docs: https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/main/docs/configuration.md
sources:
  github: ChromeDevTools/chrome-devtools-mcp
  npm: chrome-devtools-mcp
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - playwright-mcp
---

### MCP クライアントに登録

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@latest", "--no-usage-statistics"]
    }
  }
}
```

Claude Code の場合

```sh
claude mcp add chrome-devtools --scope user npx chrome-devtools-mcp@latest
```

### 主なオプション

ヘッドレス / 一時プロファイル / 起動済み Chrome に接続

```sh
npx chrome-devtools-mcp@latest --headless --isolated
npx chrome-devtools-mcp@latest --browser-url=http://127.0.0.1:9222
```

### CLI として使う

MCP を介さずターミナルから操作

```sh
npm i chrome-devtools-mcp@latest -g
chrome-devtools navigate_page 1 --url "https://developers.chrome.com"
chrome-devtools take_screenshot 1 --filePath screenshot.png
```

### 最初のプロンプト

```text
Check the performance of https://developers.chrome.com
```
