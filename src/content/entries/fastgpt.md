---
name:
  en: FastGPT
category:
  main: automation
  sub: llm-app
tags:
  - self-hosted
  - saas
  - gui
summary:
  ja: labring（Sealosの開発元）製のAIエージェント・ナレッジベース構築プラットフォーム。文書の取り込み・ベクトル化によるRAGと可視化ワークフローを備え、アプリはOpenAI互換APIで呼べる。DockerやSealosでセルフホスト可。Apache-2.0に追加条件を付けた独自ライセンス（SaaS提供・ロゴ削除に制限）。
  en: AI agent building platform with data processing, model invocation and visual Flow workflow orchestration.
useCases:
  - 社内文書を取り込んだナレッジベースQ&Aを作りたいとき
  - 作ったAIアプリをOpenAI互換APIで既存システムから呼びたいとき
  - ワークフローを可視化しながらRAGの処理を調整したいとき
links:
  website: https://fastgpt.io/
  repo: https://github.com/labring/FastGPT
  docs: https://doc.fastgpt.io/
sources:
  github: labring/FastGPT
license: FastGPT Open Source License
platforms:
  - linux
  - web
languages:
  - typescript
relations:
  depends:
    - docker
  alternatives:
    - dify
---

### Docker でセルフホスト

対話式に構成ファイルを取得して起動

```sh
bash <(curl -fsSL https://doc.fastgpt.io/deploy/install.sh)
docker compose up -d
```

### アプリを OpenAI 互換 API で呼ぶ

アプリの「API アクセス」で発行したキーを使う。chatId を渡すと会話履歴が続く

```sh
curl -X POST http://localhost:3000/api/v1/chat/completions \
  -H "Authorization: Bearer fastgpt-xxxx" -H 'Content-Type: application/json' \
  -d '{"chatId":"user-123","stream":false,"messages":[{"role":"user","content":"こんにちは"}]}'
```
