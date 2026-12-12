---
name:
  en: Continue
aliases:
  - Continue.dev
  - cn
  - Continue CLI
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - cli
  - gui
summary:
  ja: VS Code・JetBrains向けのオープンソースAIコーディングアシスタント（Apache-2.0）。任意のLLM（APIキーやOllamaなどのローカルモデル）で補完・チャット・エージェントを使える拡張として広まり、のちにCLI（cn）とPRごとにAIチェックを走らせる機能を加えた。2026年に開発を終了し、最終版2.0.0を出してリポジトリは読み取り専用になった。既存の利用者は継続して使えるが、新規導入は他のツールを検討したい。
  en: Open-source coding agent available as a CLI, VS Code extension, and JetBrains plugin (no longer actively maintained).
useCases:
  - すでに導入済みのContinueの設定をそのまま使い続けたいとき
  - 開発終了したツールからの移行を計画したいとき
links:
  website: https://www.continue.dev/
  repo: https://github.com/continuedev/continue
  docs: https://docs.continue.dev/
sources:
  github: continuedev/continue
  npm: '@continuedev/cli'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - cline
    - github-copilot
  pairs:
    - ollama
    - vscode
---

### インストール

VS Code 拡張 / CLI

```sh
code --install-extension Continue.continue
npm i -g @continuedev/cli
```

### CLI（cn）

対話モード / 非対話で1回だけ実行

```sh
cn
cn -p "このファイルの型エラーを直して"
```

### 設定（~/.continue/config.yaml）

ローカルの Ollama モデルを使う例

```yaml
name: My Config
version: 1.0.0
schema: v1
models:
  - name: Qwen Coder
    provider: ollama
    model: qwen2.5-coder:7b
```
