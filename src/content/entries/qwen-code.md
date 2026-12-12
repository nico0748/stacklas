---
name:
  en: Qwen Code
aliases:
  - qwen
  - qwen-code
category:
  main: ai
  sub: coding-agent
icon: si:qwen
tags:
  - oss
  - cli
summary:
  ja: Alibaba の Qwen チームによるオープンソースのターミナル型コーディングエージェント（TypeScript製、Apache-2.0）。Gemini CLIのフォークとして始まり、Qwen系コーディングモデル向けに調整されている。OpenAI・Anthropic・Gemini・Qwen互換のAPIやOllama・vLLMのローカルモデルを実行中に切り替えられ、メモリ、Skills、サブエージェント、MCPに対応。IDEプラグイン、デスクトップアプリ、SDK、チャットアプリ連携もある。
  en: The open-source AI coding agent for your terminal, editor, desktop, browser, and chat.
useCases:
  - Qwen系のコーディングモデルをターミナルから使いたいとき
  - vLLMやOllamaのローカルモデルでコーディングエージェントを動かしたいとき
  - Gemini CLIに近い操作感で好きなモデルを使いたいとき
links:
  docs: https://qwenlm.github.io/qwen-code-docs/en/users/overview
  repo: https://github.com/QwenLM/qwen-code
sources:
  github: QwenLM/qwen-code
  npm: '@qwen-code/qwen-code'
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - gemini-cli
    - claude-code
  pairs:
    - mcp
    - ollama
---

### インストール

npm（Node.js 22 以上）/ Homebrew

```sh
npm install -g @qwen-code/qwen-code@latest
brew install qwen-code
```

### 使い方

プロジェクトで起動 / 非対話で1回だけ実行

```sh
cd /path/to/your-project
qwen
qwen -p "この関数の単体テストを書いて"
```
