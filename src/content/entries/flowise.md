---
name:
  en: Flowise
aliases:
  - FlowiseAI
category:
  main: automation
  sub: llm-app
tags:
  - oss
  - self-hosted
  - saas
  - freemium
  - gui
summary:
  ja: ドラッグ＆ドロップで LLM チェーン・RAG・マルチエージェントを組めるローコードツール。LangChain.js ベースで、作ったフローは API やチャット埋め込みで使える。2025年に Workday が買収。本体は Apache-2.0、enterprise ディレクトリは商用ライセンス。
  en: Build AI agents visually.
useCases:
  - ドラッグ＆ドロップでRAGやエージェントのフローを試作したいとき
  - 作ったチャットボットをWebサイトに埋め込みたいとき
  - LangChain.jsの部品をノーコードで組み合わせたいとき
links:
  website: https://flowiseai.com/
  repo: https://github.com/FlowiseAI/Flowise
  docs: https://docs.flowiseai.com/
sources:
  github: FlowiseAI/Flowise
  versionFrom: none
license: Apache-2.0 (enterprise 部分を除く)
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
  - javascript
relations:
  depends:
    - nodejs
  alternatives:
    - langflow
  pairs:
    - langchain
---

### 起動

npm でインストールして起動（http://localhost:3000）

```sh
npm install -g flowise
npx flowise start
```

Docker で起動

```sh
docker run -d --name flowise -p 3000:3000 flowiseai/flowise
```

### フローを API で呼ぶ

Chatflow の ID を指定して予測を実行

```sh
curl -X POST http://localhost:3000/api/v1/prediction/<chatflow-id> \
  -H 'Content-Type: application/json' -d '{"question":"Hello"}'
```
