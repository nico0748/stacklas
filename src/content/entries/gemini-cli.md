---
name:
  en: Gemini CLI
aliases:
  - gemini
  - '@google/gemini-cli'
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - cli
summary:
  ja: Googleのオープンソースのターミナル型AIエージェント（TypeScript製、Apache-2.0）。GEMINI.md によるプロジェクト指示、MCP、拡張機能、Agent Client Protocol に対応する。2026年6月18日に無料枠と Google AI Pro / Ultra での利用が後継の Antigravity CLI（agy）へ移り、現在は Gemini Code Assist Standard / Enterprise と有料APIキー向けに保守されている。個人で新しく使うなら Antigravity CLI が推奨。
  en: An open-source AI agent that brings the power of Gemini directly into your terminal.
useCases:
  - Gemini Code Assistの有償版でターミナルからGeminiを使いたいとき
  - GEMINI.mdで指示したエージェントを有料APIキーで動かしたいとき
  - 既存のGemini CLIの拡張機能やワークフローを保守したいとき
links:
  website: https://geminicli.com/
  repo: https://github.com/google-gemini/gemini-cli
  docs: https://geminicli.com/docs/
sources:
  github: google-gemini/gemini-cli
  npm: '@google/gemini-cli'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - claude-code
    - openai-codex
  pairs:
    - mcp
    - agent-client-protocol
---

### インストールと起動

npx で試す / グローバルインストール / Homebrew

```sh
npx @google/gemini-cli
npm install -g @google/gemini-cli
brew install gemini-cli
```

対話モード / 非対話で1回だけ実行

```sh
gemini
gemini -p "src/ の構成を説明して"
```

### 認証（エンタープライズ・API キー）

Gemini API キーまたは Google Cloud プロジェクトを指定

```sh
export GEMINI_API_KEY="..."
export GOOGLE_CLOUD_PROJECT="my-project"
```

### よく使うコマンド

MCP サーバーの追加 / プロジェクト指示（GEMINI.md）の確認

```sh
gemini mcp add playwright npx @playwright/mcp@latest
```

```text
/memory show
/mcp
/tools
```
