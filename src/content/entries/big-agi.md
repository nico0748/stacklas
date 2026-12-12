---
name:
  en: big-AGI
aliases:
  - Big-AGI
  - big-agi
category:
  main: ai
  sub: chat-ui
tags:
  - oss
  - self-hosted
  - gui
  - freemium
summary:
  ja: 上級者向けのマルチモデルAIワークスペース（Next.js製のWebアプリ、MIT）。同じ質問を複数のLLMに投げて比較・統合する「Beam」、ペルソナ、音声通話、図の生成、リクエストの中身を確認できるインスペクタが特徴で、自分のAPIキーで各社のモデルやOllamaなどのローカルモデルを使う。セルフホスト（Docker・Vercel）のほか、big-agi.com の無料版と端末間同期つきの有料Pro版がある。
  en: The multi-model AI workspace for experts.
useCases:
  - 同じ質問を複数のLLMに投げて回答を比べたいとき
  - 自分のAPIキーで各社モデルを1つの画面で使い分けたいとき
  - LLMに送るリクエストの中身を確認しながらプロンプトを調整したいとき
links:
  website: https://big-agi.com/
  repo: https://github.com/enricoros/big-AGI
sources:
  github: enricoros/big-AGI
platforms:
  - web
languages:
  - typescript
relations:
  alternatives:
    - open-webui
    - librechat
---

### Docker で起動

http://localhost:3000 で開く

```sh
docker run -d -p 3000:3000 ghcr.io/enricoros/big-agi
```

### ソースから起動

```sh
git clone https://github.com/enricoros/big-AGI.git
cd big-AGI
npm install
npm run dev
```

本番ビルド

```sh
npm run build
npm run start
```
