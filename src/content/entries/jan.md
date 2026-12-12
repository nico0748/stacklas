---
name:
  en: Jan
aliases:
  - jan.ai
  - janhq
  - Jan Desktop
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - gui
summary:
  ja: オフラインで動くオープンソースのChatGPT代替デスクトップアプリ。Hugging Faceからモデルを取得して内蔵のllama.cppで実行し、クラウドモデルにも切り替えられる。カスタムアシスタント、MCP連携、localhost:1337 のOpenAI互換APIを備える。Tauri製、開発はMenlo Research。Apache-2.0。
  en: Jan is an open source alternative to ChatGPT that runs 100% offline on your computer.
useCases:
  - ネットにつながずにChatGPT風のチャットを手元で使いたいとき
  - Hugging FaceのモデルをGUIでダウンロードしてすぐ試したいとき
  - ローカルモデルをOpenAI互換APIとして自作アプリから呼びたいとき
links:
  website: https://jan.ai/
  repo: https://github.com/janhq/jan
  docs: https://jan.ai/docs
sources:
  github: janhq/jan
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - rust
relations:
  depends:
    - llama-cpp
  alternatives:
    - lm-studio
    - ollama
---

### インストール

jan.ai または GitHub Releases からダウンロード（Windows は Microsoft Store、Linux は Flathub もある）

```text
https://jan.ai/
https://github.com/janhq/jan/releases
```

### ローカル API サーバー

設定で Local API Server を有効にすると OpenAI 互換 API が使える

```sh
curl http://localhost:1337/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model": "<ダウンロード済みモデルID>", "messages": [{"role": "user", "content": "Hello"}]}'
```

### ソースからビルド

Node.js 20+・Yarn 4・Make・Rust が必要

```sh
git clone https://github.com/janhq/jan
cd jan
make dev
```
