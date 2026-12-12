---
name:
  en: AGENTS.md
aliases:
  - agents.md
  - AGENTS.md format
category:
  main: ai
  sub: protocol
tags:
  - oss
  - spec
summary:
  ja: AIコーディングエージェント向けの指示を書く「エージェント用README」のオープン形式。リポジトリ直下（モノレポでは各パッケージ）の AGENTS.md にセットアップ・テスト・規約・PRルールをMarkdownで書く。Codex・Copilot・Cursor・Jules・Ampなどが読む。2025年12月からAAIFのプロジェクト。MIT。
  en: A simple, open format for guiding coding agents.
useCases:
  - リポジトリのビルドやテスト手順をAIエージェントに伝えたいとき
  - 複数のコーディングエージェントに共通の指示を置きたいとき
  - モノレポのパッケージごとにAIへの規約を書き分けたいとき
links:
  website: https://agents.md/
  repo: https://github.com/agentsmd/agents.md
sources:
  github: agentsmd/agents.md
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
relations:
  pairs:
    - mcp
---

### 最小の AGENTS.md

決まった書式はなく、見出しつきの Markdown で書く

```markdown
# AGENTS.md

## Dev environment tips
- `pnpm install` で依存を入れる
- パッケージへの移動は `pnpm dlx turbo run where <project_name>`

## Testing instructions
- `pnpm turbo run test --filter <project_name>` で対象パッケージのテスト
- コミット前に `pnpm lint` と `pnpm test` を通す

## PR instructions
- タイトル形式: [<project_name>] <Title>
```

### 置き場所

ルートに置き、モノレポではサブパッケージにも置ける（作業中のファイルに最も近いものが優先される）

```sh
touch AGENTS.md packages/web/AGENTS.md
```
