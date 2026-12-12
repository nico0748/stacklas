---
name:
  en: GitHub Copilot
aliases:
  - Copilot
  - Copilot CLI
  - copilot
  - Copilot cloud agent
  - Copilot coding agent
category:
  main: ai
  sub: coding-agent
tags:
  - cli
  - gui
  - saas
  - freemium
icon: si:githubcopilot
summary:
  ja: GitHubのAIコーディング支援。VS Code・Visual Studio・JetBrains・Xcode・Eclipseでのコード補完とチャット・エージェントモードに加え、IssueからPRまでを自律的に作るCopilot cloud agent（旧coding agent）、PRの自動レビュー、ターミナルで動くCopilot CLI（2026年2月GA）、デスクトップのGitHub Copilot appがある。OpenAI・Anthropic・Googleなど複数のモデルを選べ、MCPとAGENTS.mdに対応。無料プランあり、本体はプロプライエタリ。
  en: AI pair programmer and coding agent built into GitHub, your editor and your terminal.
useCases:
  - 普段使いのIDEでAIのコード補完とチャットを使いたいとき
  - IssueをアサインするだけでAIにPRを作らせたいとき
  - PRの自動レビューをGitHub上で回したいとき
links:
  website: https://github.com/features/copilot
  repo: https://github.com/github/copilot-cli
  docs: https://docs.github.com/copilot
sources:
  github: github/copilot-cli
  npm: '@github/copilot'
  versionFrom: none
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
relations:
  alternatives:
    - claude-code
    - openai-codex
  pairs:
    - vscode
    - github-actions
    - mcp
    - agents-md
---

### Copilot CLI

インストール（npm / Homebrew）と起動

```sh
npm install -g @github/copilot
brew install copilot-cli
copilot
```

非対話で1回だけ実行

```sh
copilot -p "直近のコミットの変更点を要約して"
```

CLI 内のコマンド（モデル切り替え / MCP 管理 / クラウドエージェントへ委任）

```text
/model
/mcp
/delegate
```

### リポジトリ単位の指示

Copilot が読むカスタム指示ファイル

```text
.github/copilot-instructions.md
.github/instructions/*.instructions.md
AGENTS.md
```

### Copilot cloud agent

Issue を Copilot に割り当てると、ブランチを作って作業し PR を開く（GitHub Actions 上で実行）

```text
Issue → Assignees → Copilot
```
