---
name:
  en: OpenCode
aliases:
  - opencode-ai
  - sst/opencode
category:
  main: ai
  sub: coding-agent
icon: si:opencode
tags:
  - oss
  - cli
  - gui
summary:
  ja: オープンソースのAIコーディングエージェント（MIT）。ターミナルUIを中心にデスクトップアプリ（ベータ）・IDE連携もあり、Claude・GPT・Gemini・ローカルモデルなど多数のプロバイダを切り替えて使える。LSPで型情報やエラーを取り込み、編集可能なbuildと読み取り専用のplanの2つのエージェントをTabで切り替える。GitHubスター数はコーディングエージェントで最多級。SSTのチームが始め、現在はAnomaly（anomalyco）が開発。
  en: The open source AI coding agent.
useCases:
  - プロバイダを選ばないオープンソースのターミナル型エージェントを使いたいとき
  - 読み取り専用のplanモードで設計を相談してから実装に移りたいとき
  - LSPの型情報を使ってAIに正確な編集をさせたいとき
links:
  website: https://opencode.ai/
  repo: https://github.com/anomalyco/opencode
  docs: https://opencode.ai/docs
sources:
  github: anomalyco/opencode
  npm: '@opencode/cli'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - claude-code
    - openai-codex
    - kilo-code
  pairs:
    - mcp
    - agents-md
---

### インストール

インストーラー / npm / Homebrew / mise

```sh
curl -fsSL https://opencode.ai/v2/install | bash
npm i -g @opencode/cli@latest
brew install anomalyco/tap/opencode-v2
mise use -g opencode
```

### 使い方

プロバイダにログインして起動

```sh
opencode auth login
opencode
```

非対話で1回だけ実行

```sh
opencode run "README にセットアップ手順を追記して"
```

TUI 内: AGENTS.md の生成 / モデル選択（build と plan は Tab キーで切り替え）

```text
/init
/models
```
