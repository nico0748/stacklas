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
  ja: AIエージェントに専門知識や手順を追加するオープンな形式。スキルは SKILL.md（name・descriptionと手順）を含むフォルダで、スクリプトや資料も同梱でき、必要時だけ本文を読み込む。Anthropicが2025年12月に公開し、AAIFへ寄贈。Claude Code・Codex・Copilot・Cursor等が対応。Apache-2.0（文書はCC-BY-4.0）。
  en: A standardized way to give AI agents new capabilities and expertise.
useCases:
  - AIエージェントに社内の手順や専門知識を追加したいとき
  - 同じスキルを複数のエージェントで使い回したいとき
  - スクリプトや資料を同梱した作業手順をエージェントに渡したいとき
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
