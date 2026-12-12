---
name:
  en: Google Antigravity
aliases:
  - Antigravity
  - Antigravity CLI
  - agy
  - Antigravity IDE
category:
  main: ai
  sub: coding-agent
tags:
  - gui
  - cli
  - freemium
summary:
  ja: Googleのエージェント中心の開発プラットフォーム。2025年11月にAIエディタとして登場し、2026年5月のAntigravity 2.0で、複数のエージェントを並列・バックグラウンドで動かすデスクトップアプリ、Gemini CLIの後継となるAntigravity CLI（agy、Go製）、SDKを加えた（従来のAntigravity IDEも提供）。Agent Skills・フック・サブエージェント・MCPに対応。Googleアカウントで無料から使え、上限はGoogle AI Pro / Ultraで拡大。2026年末で終了するJulesの機能もここに統合される。プロプライエタリ。
  en: Google's agent-first development platform with a desktop app, CLI and IDE.
useCases:
  - 複数のコーディングエージェントを並列・バックグラウンドで動かしたいとき
  - Googleアカウントで無料からAIエディタを試したいとき
  - Gemini CLIからの移行先のターミナルエージェントを探しているとき
links:
  website: https://antigravity.google/
  repo: https://github.com/google-antigravity/antigravity-cli
  docs: https://antigravity.google/docs/cli/overview
license: Proprietary
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - gemini-cli
    - claude-code
    - openai-codex
  pairs:
    - mcp
    - agent-skills
---

### Antigravity CLI のインストール

macOS / Linux

```sh
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

Windows（PowerShell）

```powershell
irm https://antigravity.google/cli/install.ps1 | iex
```

### 起動と基本操作

起動（初回は Google アカウントでサインイン）/ バージョン確認

```sh
agy
agy --version
```

Gemini CLI の設定・スキルを取り込む

```sh
agy plugin import gemini
```

TUI 内のコマンド（`?` で一覧）

```text
/settings
/mcp
/fork
/logout
```
