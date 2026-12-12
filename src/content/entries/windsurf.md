---
name:
  en: Windsurf
aliases:
  - Windsurf Editor
  - Codeium
  - Cascade
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: si:windsurf
summary:
  ja: Codeium発のAIコードエディタ（VS Codeベース）。エージェント「Cascade」がコードベースの文脈を追いながら複数ファイルの編集・コマンド実行を進め、Tab補完、プレビュー、MCP、ルール・メモリ機能、自社のSWEシリーズのモデルを備える。2025年7月にGoogleが創業チームを引き抜いた後、残りの事業をDevinのCognitionが買収し、エディタからDevinにタスクを任せる連携も加わった。JetBrains向けプラグインもある。無料プランと有料プランがあるプロプライエタリ製品。
  en: The AI-native code editor with the Cascade agent.
useCases:
  - AI エージェントに複数ファイルの編集やコマンド実行を任せたいとき
  - エディタから Devin にタスクを渡して並行で進めたいとき
  - JetBrains IDE でも同じ AI エージェントを使いたいとき
links:
  website: https://windsurf.com/
  docs: https://docs.windsurf.com/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - cursor
    - vscode
  pairs:
    - devin
    - mcp
---

### ショートカット（macOS。Windows/Linux は Cmd→Ctrl）

Cascade パネルを開く / インラインで AI に指示

```text
Cmd+L / Cmd+I
```

### ルール

ワークスペースのルールを置く場所（Cascade が常に参照）

```text
.windsurf/rules/*.md
```

### シェルから開く

```sh
windsurf .
```
