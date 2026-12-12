---
name:
  en: Sim
aliases:
  - Sim Studio
  - sim.ai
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
  ja: AIエージェントとワークフローを作って運用するワークスペース（旧 Sim Studio）。キャンバスでブロックをつなぐビジュアルビルダーで、主要LLMと280以上の連携（Slack・Notion・HubSpot・各種DB等）を組み合わせ、API・スケジュール・Webhookで実行できる。クラウド版のほかセルフホスト可。Apache-2.0。
  en: A workspace to build, deploy and manage AI agents and workflows.
useCases:
  - LLMとSlackやNotionなどの連携をキャンバスでつないで自動化したいとき
  - AIエージェントのワークフローをスケジュールやWebhookで動かしたいとき
  - AI中心のワークフロー基盤をセルフホストしたいとき
links:
  website: https://sim.ai/
  repo: https://github.com/simstudioai/sim
  docs: https://docs.sim.ai/
sources:
  github: simstudioai/sim
platforms:
  - web
  - linux
  - macos
languages:
  - typescript
relations:
  depends:
    - docker
  alternatives:
    - n8n
    - dify
---

### セルフホスト

Node.js 20 以上と Docker が必要。sim/ ディレクトリに Compose ファイルと .env を生成して起動（http://localhost:3000）

```sh
npx sim-setup
```

### API でワークフローを実行

ワークフローの入力を渡して非同期実行し、結果を取得する

```sh
curl -X POST "$BASE_URL/api/v2/workflows/$WORKFLOW_ID/execute" \
  -H "X-API-Key: $SIM_API_KEY" -H 'Content-Type: application/json' \
  -H "X-Run-Id: $RUN_ID" \
  -d '{"input": {"ticketId": "T-123"}, "async": true}'

curl -H "X-API-Key: $SIM_API_KEY" \
  "$BASE_URL/api/v2/workflows/$WORKFLOW_ID/runs/$RUN_ID?includeOutput=true"
```
