---
name:
  en: GitHub MCP Server
aliases:
  - github-mcp-server
  - GitHub MCP
category:
  main: ai
  sub: mcp-server
tags:
  - oss
  - server
icon: devicon:github/github-original.svg
summary:
  ja: GitHub公式のMCPサーバー。リポジトリ・Issue・PR・Actions・コードスキャン結果などをAIエージェントから操作できる。GitHubがホストするリモート版（OAuth/PAT）と、Dockerやバイナリで動かすローカル版がある。toolsets や読み取り専用モードで権限を絞れる。Go製、MITライセンス。
  en: GitHub's official MCP Server.
useCases:
  - AIエージェントからGitHubのIssueやPRを操作させたいとき
  - Actionsの失敗やコードスキャン結果をAIに調べさせたいとき
  - 読み取り専用モードでAIにリポジトリを安全に参照させたいとき
links:
  repo: https://github.com/github/github-mcp-server
sources:
  github: github/github-mcp-server
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  pairs:
    - mcp
    - docker
---

### Claude Code へ登録（リモート）

GitHub ホストのサーバーに PAT で接続

```sh
claude mcp add --transport http github https://api.githubcopilot.com/mcp \
  -H "Authorization: Bearer $GITHUB_PAT"
```

### ローカル（Docker）

```sh
claude mcp add github -e GITHUB_PERSONAL_ACCESS_TOKEN=$GITHUB_PAT \
  -- docker run -i --rm -e GITHUB_PERSONAL_ACCESS_TOKEN ghcr.io/github/github-mcp-server
```

### 設定 JSON

ツール群を絞り、読み取り専用で起動

```json
{
  "mcpServers": {
    "github": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm",
        "-e", "GITHUB_PERSONAL_ACCESS_TOKEN",
        "-e", "GITHUB_TOOLSETS=repos,issues,pull_requests",
        "-e", "GITHUB_READ_ONLY=1",
        "ghcr.io/github/github-mcp-server"
      ],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "<YOUR_TOKEN>" }
    }
  }
}
```

### バイナリ直接実行

```sh
GITHUB_PERSONAL_ACCESS_TOKEN=xxx github-mcp-server stdio --toolsets repos,issues --read-only
```
