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
  ja: labring（Sealos の開発元）製の AI エージェント・ナレッジベース構築プラットフォーム。文書の取り込み・分割・ベクトル化による RAG と、Flow による可視化ワークフローのオーケストレーションを備え、作ったアプリは OpenAI 互換 API で呼び出せる。中国で広く使われ、Docker や Sealos でセルフホストできる。ライセンスは Apache-2.0 に追加条件を付けた FastGPT Open Source License（マルチテナント SaaS としての提供やロゴの削除などに制限）。
  en: AI agent building platform with data processing, model invocation and visual Flow workflow orchestration.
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
