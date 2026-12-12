---
name:
  en: TRAE
aliases:
  - Trae
  - Trae IDE
  - Trae SOLO
  - trae-agent
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: si:trae
summary:
  ja: ByteDance製のAIコードエディタ（VS Codeベース）。チャットと補完に加え、要件から実装・プレビュー・デプロイまで任せる自律モード「SOLO」、カスタムエージェント、MCP、プロジェクトルールを備える。VS Code・Cursorの設定や拡張を取り込める。グローバル版（trae.ai）と中国版（trae.cn）があり、無料プランと有料プランがあるプロプライエタリ製品。研究用の別プロジェクトとしてCLIエージェントのTrae Agent（MIT）も公開している。
  en: The real AI engineer — adaptive AI IDE by ByteDance.
useCases:
  - 要件から実装やプレビューまで AI に自律的に任せたいとき
  - VS Code や Cursor の設定を引き継いで AI エディタを試したいとき
  - MCP やカスタムエージェントで AI 開発環境を拡張したいとき
links:
  website: https://www.trae.ai/
  docs: https://docs.trae.ai/
license: Proprietary（Trae Agent は MIT）
platforms:
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - cursor
    - windsurf
  pairs:
    - mcp
---

### プロジェクトのルール

AI への常設指示（プロジェクト単位）

```text
.trae/rules/project_rules.md
```

### Trae Agent（OSS の CLI エージェント）

インストール

```sh
git clone https://github.com/bytedance/trae-agent.git
cd trae-agent
uv sync --all-extras
```

タスクを実行 / 対話モード / 設定の確認

```sh
trae-cli run "Create a hello world Python script"
trae-cli interactive
trae-cli show-config
```
