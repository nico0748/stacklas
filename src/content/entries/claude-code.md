---
name:
  en: Claude Code
aliases:
  - claude
  - Claude Code CLI
category:
  main: ai
  sub: coding-agent
tags:
  - cli
  - gui
  - paid
icon: devicon:claudecode/claudecode-original.svg
summary:
  ja: Anthropic製のエージェント型コーディングツール。ターミナルでコードベースを読み、ファイル編集・コマンド実行・git操作まで自律的に進める。VS Code・JetBrains拡張、デスクトップアプリ、Web版もあり、サブエージェント、フック、MCP、Agent Skills、プラグイン、CLAUDE.md によるプロジェクト指示に対応。Stack Overflow 2026年調査で最も使われているAIエージェント。利用にはClaudeの有料プランかAPIキーが必要で、本体はプロプライエタリ。
  en: Agentic coding tool that lives in your terminal, understands your codebase, and helps you code faster.
useCases:
  - ターミナルからコードベース全体を読ませて実装やリファクタを任せたいとき
  - CLAUDE.mdやフックでチームのルールに沿ってAIに作業させたいとき
  - MCPやサブエージェントを組み合わせて開発作業を自動化したいとき
links:
  website: https://claude.com/product/claude-code
  repo: https://github.com/anthropics/claude-code
  docs: https://code.claude.com/docs/en/overview
sources:
  github: anthropics/claude-code
  npm: '@anthropic-ai/claude-code'
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
relations:
  pairs:
    - mcp
    - agent-skills
    - claude-agent-sdk
---

### インストールと起動

ネイティブインストーラー（macOS / Linux。npm 版は非推奨）

```sh
curl -fsSL https://claude.ai/install.sh | bash
```

プロジェクトで起動 / 直前の会話を再開 / 過去の会話を選んで再開

```sh
claude
claude -c
claude --resume
```

### 非対話モード

結果だけを出力（スクリプト・CI 向け）

```sh
claude -p "このリポジトリのテストを実行して失敗の原因を要約して"
```

### よく使うスラッシュコマンド

CLAUDE.md の生成 / コンテキスト圧縮 / モデル切り替え

```text
/init
/compact
/model
```

### MCP サーバーを追加

```sh
claude mcp add playwright -- npx @playwright/mcp@latest
claude mcp list
```
