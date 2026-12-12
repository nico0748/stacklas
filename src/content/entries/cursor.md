---
name:
  en: Cursor
aliases:
  - Anysphere
  - Cursor IDE
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:cursor/cursor-original.svg
summary:
  ja: Anysphere製のAIコードエディタ。VS Codeのフォークとして始まり、高精度なTab補完、選択範囲のインライン編集、コードベース全体を扱うエージェント、クラウドで動くバックグラウンドエージェント、PRレビューのBugbotでAIエディタの代表格になった。2026年4月のCursor 3で複数エージェントを管理するAgents Windowを導入。同年6月にSpaceXによる買収（約600億ドル）が発表され、取得完了後の11月30日にxAIのGrok Buildへの統合とCursorブランドの終了を発表した（既存の機能・セッションはGrok Buildのデスクトップアプリに引き継がれる）。プロプライエタリ。
  en: AI code editor and coding agent (now part of Grok Build).
useCases:
  - エディタ内のエージェントにコードベース全体の変更を任せたいとき
  - VS Code の操作感のまま強力な AI 補完を使いたいとき
  - AI に PR のレビューやバグ検出を手伝わせたいとき
links:
  website: https://cursor.com/
  docs: https://cursor.com/docs
license: Proprietary
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - vscode
    - github-copilot
    - claude-code
---

### ショートカット（macOS。Windows/Linux は Cmd→Ctrl）

インライン編集 / チャットに選択範囲を追加 / エージェント

```text
Cmd+K / Cmd+L / Cmd+I
```

AI の提案を受け入れる / 却下

```text
Tab / Esc
```

### プロジェクトのルール

エージェントへの常設指示（AGENTS.md も読む）

```text
.cursor/rules/*.mdc
```

### シェルから開く

コマンドパレットで「Install 'cursor' command」を実行したあと

```sh
cursor .
```
