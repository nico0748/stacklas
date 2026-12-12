---
name:
  en: Crush
aliases:
  - charmbracelet/crush
  - Charm Crush
category:
  main: ai
  sub: coding-agent
tags:
  - cli
summary:
  ja: Charm（Bubble Teaなどのターミナルツール群の開発元）製のターミナル型コーディングエージェント（Go製）。見た目の良いTUIで、OpenAI・Anthropic互換APIを含む多数のLLMをセッション途中でも切り替えられ、LSPで型情報やエラーを取り込み、MCP（stdio・HTTP・SSE）とプラグインで拡張できる。macOS・Linux・Windowsのほか各種BSDやAndroidでも動く。ライセンスはFSL-1.1-MIT（ソースは公開、2年後にMITへ移行する条件付きライセンス）。
  en: Glamourous agentic coding for all.
useCases:
  - 見た目の良いTUIで動くターミナル型コーディングエージェントを使いたいとき
  - 作業の途中でLLMを切り替えながらコーディングしたいとき
  - BSDやAndroidなど幅広い環境でAIエージェントを動かしたいとき
links:
  website: https://charm.land/
  repo: https://github.com/charmbracelet/crush
  docs: https://crush.charm.land/
sources:
  github: charmbracelet/crush
  npm: '@charmland/crush'
license: FSL-1.1-MIT
platforms:
  - linux
  - macos
  - windows
  - android
languages:
  - go
relations:
  alternatives:
    - opencode
    - claude-code
  pairs:
    - mcp
---

### インストール

Homebrew / npm / winget / Go

```sh
brew install charmbracelet/tap/crush
npm install -g @charmland/crush
winget install charmbracelet.crush
go install github.com/charmbracelet/crush@latest
```

### 使い方

TUI を起動

```sh
crush
```

非対話で実行（標準入力やパイプも渡せる）

```sh
crush run "What is this code doing?" <<< main.go
curl https://charm.land | crush run "Summarize this website"
crush run --quiet "Generate a README for this project" > README.md
```
