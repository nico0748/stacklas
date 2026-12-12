---
name:
  en: Playwright MCP
aliases:
  - "@playwright/mcp"
  - playwright-mcp
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - server
icon: devicon:playwright/playwright-original.svg
summary:
  ja: Microsoft製のブラウザ操作用MCPサーバー。スクリーンショットではなくアクセシビリティツリーを使うため、画像認識なしでLLMがページを操作できる。トークン効率を重視するコーディングエージェントには姉妹プロジェクトの Playwright CLI + Skills も勧められている。Apache-2.0。
  en: Playwright MCP server for browser automation.
useCases:
  - 画像認識なしでLLMにWebページを操作させたいとき
  - AIエージェントにE2Eの操作手順を試させたいとき
  - フォーム入力などの定型ブラウザ作業をAIに任せたいとき
links:
  repo: https://github.com/microsoft/playwright-mcp
sources:
  github: microsoft/playwright-mcp
  npm: "@playwright/mcp"
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - playwright
    - nodejs
  pairs:
    - mcp
---

### クライアントへ登録

Claude Code / Codex

```sh
claude mcp add playwright npx @playwright/mcp@latest
codex mcp add playwright npx "@playwright/mcp@latest"
```

VS Code

```sh
code --add-mcp '{"name":"playwright","command":"npx","args":["@playwright/mcp@latest"]}'
```

### 設定 JSON

多くのクライアント共通の書式（ヘッドレス・プロファイルを保存しない）

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--headless", "--isolated"]
    }
  }
}
```

### HTTP で単独起動

ディスプレイのある環境で起動し、クライアントからは URL で接続

```sh
npx @playwright/mcp@latest --port 8931
```

```json
{ "mcpServers": { "playwright": { "url": "http://localhost:8931/mcp" } } }
```
