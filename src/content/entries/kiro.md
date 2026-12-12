---
name:
  en: Kiro
aliases:
  - Kiro IDE
  - Kiro CLI
  - kiro-cli
  - Amazon Q Developer
category:
  main: devtools
  sub: editor
tags:
  - gui
  - cli
  - freemium
summary:
  ja: AWS製のエージェント型開発環境。プロンプトから要件・設計・タスクの仕様書（Specs）を作って実装・検証まで進める「仕様駆動開発」が特徴で、ステアリング（プロジェクトの規約）、イベントで動くフック、Powers、MCP、Agent Skills、チェックポイントを備える。Code OSSベースのIDE、CLI（kiro-cli、旧Amazon Q Developer CLI）、クラウドで動くWeb版、モバイル版があり、同じエージェントを共有する。Amazon Q DeveloperのIDEプラグインは2027年4月30日にサポート終了予定で、移行先がKiro。無料枠と有料プランがあるプロプライエタリ製品。
  en: Agentic AI development platform from spec to production, in the IDE and terminal.
useCases:
  - 要件と設計の仕様書を作ってから AI に実装を進めさせたいとき
  - Amazon Q Developer の IDE プラグインから移行したいとき
  - プロジェクトの規約やフックを AI エージェントに守らせたいとき
links:
  website: https://kiro.dev/
  repo: https://github.com/kirodotdev/Kiro
  docs: https://kiro.dev/docs/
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
    - cursor
    - windsurf
    - claude-code
  pairs:
    - mcp
    - agent-skills
---

### Kiro CLI

インストール（macOS / Linux）とログイン

```sh
curl -fsSL https://cli.kiro.dev/install | bash
kiro-cli login
```

対話チャットを開始

```sh
kiro-cli chat
```

### プロジェクトの設定ファイル

仕様書（要件・設計・タスク）とステアリング（規約・技術スタック）

```text
.kiro/specs/<feature>/requirements.md
.kiro/specs/<feature>/design.md
.kiro/specs/<feature>/tasks.md
.kiro/steering/*.md
```
