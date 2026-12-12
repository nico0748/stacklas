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
  ja: AIコーディングエージェント向けの指示を書く「エージェント用README」のオープン形式。リポジトリ直下（モノレポでは各パッケージ）の AGENTS.md に、セットアップ・テスト方法・規約・PRルールを普通のMarkdownで書く。OpenAI・Google・Cursor・Sourcegraph（Amp）・Factoryなどの共同の取り組みで、Codex・GitHub Copilot・Cursor・Jules・Ampなどが読む。2025年12月からAgentic AI Foundation（AAIF）のプロジェクト。MITライセンス。
  en: A simple, open format for guiding coding agents.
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
