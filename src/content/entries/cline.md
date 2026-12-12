---
name:
  en: Cline
aliases:
  - Claude Dev
  - cline-cli
category:
  main: ai
  sub: coding-agent
icon: si:cline
tags:
  - oss
  - cli
  - gui
summary:
  ja: オープンソースのコーディングエージェント（TypeScript製、Apache-2.0）。VS Code拡張として広まり、現在はJetBrainsプラグイン、CLI、デスクトップアプリでも使える。Plan/Actモードで計画と実行を分け、ファイル編集・コマンド実行を差分と承認つきで進め、チェックポイントで巻き戻せる。好きなLLMプロバイダのAPIキーを使え、MCP、.clinerules、スキル、スケジュール実行に対応。旧名Claude Dev。Roo Code・Kilo Codeはここから派生した。
  en: Autonomous coding agent in your IDE, terminal and desktop.
useCases:
  - VS Codeで差分を確認・承認しながらAIにファイル編集させたいとき
  - 計画と実行を分けてAIエージェントに作業させたいとき
  - 自前のAPIキーでオープンソースのコーディングエージェントを使いたいとき
links:
  website: https://cline.bot/
  repo: https://github.com/cline/cline
  docs: https://docs.cline.bot/
sources:
  github: cline/cline
  npm: cline
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - claude-code
    - aider
  pairs:
    - vscode
    - mcp
---

### CLI

インストールと対話モード

```sh
npm i -g cline
cline
```

非対話で実行 / パイプで差分を渡してレビュー / JSON 出力

```sh
cline "Run tests and fix any failures"
git diff origin/main | cline "Review these changes for issues"
cline --json "List all TODO comments"
```

MCP サーバーの管理

```sh
cline mcp
```

### プロジェクトのルール

コーディング規約・手順を置くと CLI・VS Code・JetBrains のすべてで読み込まれる

```text
.clinerules
```
