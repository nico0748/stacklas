---
name:
  en: Chatbox
aliases:
  - Chatbox AI
  - chatboxai
category:
  main: ai
  sub: chat-ui
tags:
  - oss
  - gui
summary:
  ja: ChatGPT・Claude・Gemini・DeepSeek・Ollamaなど多数のLLMを使えるデスクトップ向けAIチャットクライアント。会話データはローカルに保存し、プロンプトライブラリ、画像生成、ファイル・画像の読み込み、Markdown・LaTeX表示に対応する。GitHubのCommunity EditionはGPL-3.0で、追加機能やモバイル・Web版を含む公式のChatbox AIアプリはプロプライエタリ（無料で使える）。
  en: Desktop client for ChatGPT, Claude and other LLMs.
useCases:
  - ChatGPTやClaudeなど複数のAPIをデスクトップアプリで使い分けたいとき
  - 会話履歴をクラウドに置かずローカルに保存したいとき
  - Ollamaのローカルモデルを手軽なGUIで試したいとき
links:
  website: https://chatboxai.app/
  repo: https://github.com/chatboxai/chatbox
sources:
  github: chatboxai/chatbox
license: GPL-3.0
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
  - web
languages:
  - typescript
relations:
  alternatives:
    - cherry-studio
    - lobehub
  pairs:
    - ollama
---

### インストール

GitHub Releases か公式サイトからダウンロード。macOS は Homebrew でも入る

```sh
brew install --cask chatbox
```

### ローカル LLM につなぐ

設定 → モデルプロバイダ で Ollama を選び、API ホストを指定

```text
http://127.0.0.1:11434
```

### ソースからビルド（Community Edition）

```sh
git clone https://github.com/chatboxai/chatbox.git
cd chatbox
pnpm install
pnpm run dev
```
