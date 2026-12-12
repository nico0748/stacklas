---
name:
  en: OpenAI Codex
aliases:
  - codex
  - Codex CLI
  - Codex app
  - Codex Web
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - cli
  - gui
  - saas
summary:
  ja: OpenAIのコーディングエージェント。ローカルで動くCodex CLI（Rust製、Apache-2.0）を中心に、VS Code・Cursorなど向けIDE拡張、デスクトップアプリ（Codex app）、クラウドでタスクを並列実行するCodex Web、GitHubのPRレビューまで同じエージェントで使える。サンドボックスと承認モードで実行範囲を制御し、AGENTS.md・MCP・Agent Skillsに対応。ChatGPTのプランでサインインするかAPIキーで使う。
  en: Lightweight coding agent that runs in your terminal.
useCases:
  - ChatGPTのプランのままコーディングエージェントを使いたいとき
  - サンドボックスで実行範囲を制限しながらAIにコマンドを実行させたいとき
  - 複数のタスクをクラウドで並列に実行させたいとき
links:
  website: https://developers.openai.com/codex
  repo: https://github.com/openai/codex
  docs: https://developers.openai.com/codex/cli
sources:
  github: openai/codex
  npm: '@openai/codex'
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - rust
relations:
  alternatives:
    - claude-code
  pairs:
    - agents-md
    - mcp
---

### インストールと起動

インストーラー（macOS / Linux）または npm / Homebrew

```sh
curl -fsSL https://chatgpt.com/codex/install.sh | sh
npm install -g @openai/codex
brew install --cask codex
```

対話モードで起動 / デスクトップアプリを開く

```sh
codex
codex app
```

### 非対話実行

1回のタスクを実行して終了（CI・スクリプト向け）

```sh
codex exec "依存パッケージを更新してテストを通して"
```

サンドボックスを指定（read-only / workspace-write / danger-full-access）

```sh
codex --sandbox workspace-write
```

### 設定（~/.codex/config.toml）

承認ポリシー・サンドボックスの既定値と MCP サーバー

```toml
approval_policy = "on-request"
sandbox_mode = "workspace-write"

[mcp_servers.context7]
command = "npx"
args = ["-y", "@upstash/context7-mcp"]
```
