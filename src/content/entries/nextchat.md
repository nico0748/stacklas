---
name:
  en: NextChat
aliases:
  - ChatGPT-Next-Web
  - ChatGPT Next Web
category:
  main: ai
  sub: chat-ui
tags:
  - oss
  - self-hosted
  - gui
summary:
  ja: 軽量で高速なChatGPT風チャットUI（旧ChatGPT-Next-Web、Next.js製、MIT）。Vercelへのワンクリックデプロイで自分専用のWebアプリを手軽に立てられることで広まり、OpenAI・Claude・Gemini・DeepSeekなどのAPIに対応し、プロンプトのテンプレート（マスク）、MCP、PWA、Tauri製の小さなデスクトップアプリを備える。アクセスパスワード（CODE）で公開範囲を制限できる。SaaS版と企業向け版もある。
  en: Light and fast AI assistant, with Claude, DeepSeek, GPT and Gemini support.
useCases:
  - Vercelにワンクリックで自分専用のChatGPT風Webアプリを立てたいとき
  - アクセスパスワードで限られた人にだけAIチャットを公開したいとき
  - 軽量なデスクトップアプリで各社のAPIを使いたいとき
links:
  website: https://nextchat.club/
  repo: https://github.com/ChatGPTNextWeb/NextChat
sources:
  github: ChatGPTNextWeb/NextChat
platforms:
  - linux
  - macos
  - windows
  - ios
  - web
languages:
  - typescript
relations:
  alternatives:
    - lobehub
    - open-webui
---

### Docker で起動

アクセスパスワード（CODE）を付けて起動

```sh
docker pull yidadaa/chatgpt-next-web
docker run -d -p 3000:3000 \
  -e OPENAI_API_KEY=sk-xxxx \
  -e CODE=your-password \
  yidadaa/chatgpt-next-web
```

### 主な環境変数

```text
OPENAI_API_KEY   OpenAI の API キー（カンマ区切りで複数可）
BASE_URL         OpenAI 互換 API のエンドポイント
ANTHROPIC_API_KEY / GOOGLE_API_KEY / DEEPSEEK_API_KEY
CODE             アクセスパスワード（カンマ区切りで複数可）
```
