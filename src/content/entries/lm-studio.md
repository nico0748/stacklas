---
name:
  en: LM Studio
aliases:
  - lms
  - llmster
  - lmstudio
category:
  main: ai
  sub: local-inference
tags:
  - gui
  - cli
  - server
icon: si:lmstudio
summary:
  ja: ローカルLLMをGUIで検索・ダウンロード・チャット・API提供できるデスクトップアプリ。llama.cpp（GGUF）と Apple MLX で動き、OpenAI互換サーバー（:1234）、MCP、CLI（lms）、ヘッドレス版 llmster を備える。プロプライエタリだが個人・業務とも無料（CLI・SDKはMIT）。
  en: Discover, download, and run local LLMs on your computer.
useCases:
  - GUIでローカルLLMを探してダウンロード・チャットしたいとき
  - Macでllama.cppとMLXの両方のモデルを試したいとき
  - ローカルモデルをOpenAI互換サーバーとして開発に使いたいとき
links:
  website: https://lmstudio.ai/
  docs: https://lmstudio.ai/docs
license: Proprietary (free)
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - python
relations:
  depends:
    - llama-cpp
  alternatives:
    - ollama
---

### lms CLI

モデルを取得 / 一覧 / ロード状況

```sh
lms get openai/gpt-oss-20b
lms ls
lms ps
```

モデルのロードとアンロード

```sh
lms load <model> -y
lms unload --all
```

### ローカル API サーバー

OpenAI 互換サーバーを起動（http://localhost:1234）

```sh
lms server start
curl http://localhost:1234/v1/models
```

### ヘッドレス（llmster）

GUI なしでサーバーや CI に入れる

```sh
curl -fsSL https://lmstudio.ai/install.sh | bash
lms daemon up
```
