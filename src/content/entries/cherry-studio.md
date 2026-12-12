---
name:
  en: Cherry Studio
aliases:
  - cherry-studio
  - CherryHQ
category:
  main: ai
  sub: chat-ui
tags:
  - oss
  - gui
summary:
  ja: Windows・macOS・Linux向けのデスクトップAIクライアント（Electron製）。OpenAI・Anthropic・Gemini・DeepSeekなどのクラウドLLMとOllama・LM Studioのローカルモデルを1つの画面で使い分け、300以上のアシスタントのプリセット、複数モデルの同時比較、ナレッジベース（RAG）、MCP、翻訳、Web検索を備える。中国発で特にアジア圏で人気。Community EditionはAGPL-3.0で、AGPLの義務を免除する商用ライセンスも用意されている。
  en: AI productivity studio with smart chat, autonomous agents, and 300+ assistants.
useCases:
  - クラウドLLMとローカルモデルを1つのアプリで切り替えて使いたいとき
  - 複数モデルの回答を同じ画面で並べて比較したいとき
  - 手元の資料をナレッジベースにしてデスクトップで質問したいとき
links:
  website: https://cherryai.com/
  repo: https://github.com/CherryHQ/cherry-studio
  docs: https://cherryai.com/docs/en/
sources:
  github: CherryHQ/cherry-studio
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - lobehub
    - anythingllm
  pairs:
    - ollama
    - mcp
---

### インストール

GitHub Releases か公式サイトからインストーラーを入手。macOS は Homebrew でも入る

```sh
brew install --cask cherry-studio
```

### 基本の使い方

モデルプロバイダを追加（設定 → モデルプロバイダ）

```text
設定 → モデルプロバイダ → OpenAI / Anthropic / Ollama などを選び API キーまたは URL を入力
```

ローカルの Ollama を使う場合の API アドレス

```text
http://localhost:11434
```

MCP サーバーの追加

```text
設定 → MCP サーバー → 追加（stdio のコマンドまたは HTTP の URL を指定）
```
