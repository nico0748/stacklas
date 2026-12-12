---
name:
  en: Hugging Face Chat UI
aliases:
  - chat-ui
  - HuggingChat
  - huggingface/chat-ui
category:
  main: ai
  sub: chat-ui
tags:
  - oss
  - self-hosted
  - gui
icon: si:huggingface
summary:
  ja: Hugging FaceのWebチャットUI（SvelteKit製、Apache-2.0）で、HuggingChat（hf.co/chat）の本体。OpenAI互換API専用の作りで、OPENAI_BASE_URLを向けるだけでHugging Face Inference Providers・llama.cppサーバー・Ollama・OpenRouterなどのモデル一覧（/models）を読み込んで使える。会話履歴やユーザー設定はMongoDBに保存し、MongoDB同梱のDockerイメージもある。
  en: Open source codebase powering the HuggingChat app.
useCases:
  - OpenAI互換APIのモデルにHuggingChat風のWeb UIを付けたいとき
  - llama.cppサーバーやOllamaのモデルをブラウザから使えるようにしたいとき
  - 会話履歴をMongoDBに保存するチャットUIをセルフホストしたいとき
links:
  website: https://huggingface.co/chat
  repo: https://github.com/huggingface/chat-ui
sources:
  github: huggingface/chat-ui
platforms:
  - web
languages:
  - typescript
relations:
  depends:
    - mongodb
  alternatives:
    - open-webui
    - librechat
  pairs:
    - llama-cpp
---

### Docker で起動（MongoDB 同梱イメージ）

```sh
docker run -p 3000:3000 \
  -e OPENAI_BASE_URL=https://router.huggingface.co/v1 \
  -e OPENAI_API_KEY=hf_*** \
  -v chat-ui-data:/data \
  ghcr.io/huggingface/chat-ui-db:latest
```

### ソースから起動

`.env.local` に接続先を書く（llama.cpp サーバーなら http://127.0.0.1:8080/v1）

```env
OPENAI_BASE_URL=https://router.huggingface.co/v1
OPENAI_API_KEY=hf_************************
```

```sh
git clone https://github.com/huggingface/chat-ui
cd chat-ui
npm install
npm run dev -- --open
```
