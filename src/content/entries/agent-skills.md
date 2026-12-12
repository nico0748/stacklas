---
name:
  en: Agent Skills
aliases:
  - SKILL.md
  - agentskills
  - agentskills.io
  - Claude Skills
category:
  main: ai
  sub: protocol
tags:
  - oss
  - spec
icon: si:agentskills
summary:
  ja: AIエージェントに専門知識や手順を追加するためのオープンな形式。スキルは SKILL.md（name・descriptionと手順）を含むフォルダで、スクリプトや資料も同梱でき、必要なときだけ本文を読み込む段階的開示でコンテキストを節約する。Anthropicが2025年12月に公開し、2026年10月にAgentic AI Foundation（AAIF）へ寄贈。Claude Code・Codex・GitHub Copilot・Cursorなど多数が対応。Apache-2.0（文書はCC-BY-4.0）。
  en: A standardized way to give AI agents new capabilities and expertise.
links:
  website: https://agentskills.io/
  repo: https://github.com/agentskills/agentskills
  docs: https://agentskills.io/specification
sources:
  github: agentskills/agentskills
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
languages:
  - yaml
relations:
  pairs:
    - mcp
    - agents-md
---

### スキルの構成

フォルダに SKILL.md を置くだけ（他は任意）

```text
my-skill/
├── SKILL.md          # 必須: メタデータ + 手順
├── scripts/          # 任意: 実行するコード
├── references/       # 任意: 参考ドキュメント
└── assets/           # 任意: テンプレート等
```

### SKILL.md の書き方

フロントマターの name と description が発見時に読まれる

```markdown
---
name: release-notes
description: Use when writing release notes from merged pull requests.
---

# Release notes

1. `git log --merges` で前回タグ以降の PR を集める
2. 変更を Features / Fixes / Breaking に分類する
3. CHANGELOG.md の先頭に追記する
```

### 置き場所の例

プロジェクト単位のスキル（.agents/skills を読むエージェントが多い。Claude Code は .claude/skills）

```sh
mkdir -p .agents/skills/release-notes
mkdir -p .claude/skills/release-notes
```
