---
name:
  en: n8n
aliases:
  - n8n.io
  - nodemation
category:
  main: automation
  sub: workflow
tags:
  - self-hosted
  - saas
  - freemium
  - gui
icon: devicon:n8n/n8n-original.svg
summary:
  ja: ノードをつないでAPI連携・業務自動化・AIエージェントを組めるワークフロー自動化ツール。セルフホスト可能だがライセンスはフェアコードの Sustainable Use License（OSI 準拠の OSS ではなく、自社サービスとしての再販・ホスティング提供などに制限）で、.ee ファイルは別の Enterprise ライセンス。
  en: Fair-code workflow automation platform with native AI capabilities.
useCases:
  - API 連携や業務自動化を自社サーバーでセルフホストしたいとき
  - LLM を使った AI エージェントのワークフローをノードで組みたいとき
  - Zapier のタスク課金を気にせず大量のフローを回したいとき
links:
  website: https://n8n.io/
  repo: https://github.com/n8n-io/n8n
  docs: https://docs.n8n.io/
sources:
  github: n8n-io/n8n
  versionFrom: none
license: Sustainable Use License
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
  - javascript
  - python
relations:
  depends:
    - nodejs
  alternatives:
    - zapier
    - make
    - node-red
    - activepieces
    - pipedream
  pairs:
    - langchain
---

### 起動

npx でそのまま起動（http://localhost:5678）

```sh
npx n8n
```

Docker で起動（データはボリュームに保存）

```sh
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 \
  -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
```

### ワークフローのエクスポート / インポート

全ワークフローを個別ファイルで書き出す

```sh
n8n export:workflow --all --separate --output=backups/
```

JSON から取り込む

```sh
n8n import:workflow --input=my-workflow.json
```

### Webhook トリガーを叩く

Webhook ノードの Production URL に POST

```sh
curl -X POST http://localhost:5678/webhook/my-hook \
  -H 'Content-Type: application/json' -d '{"name":"test"}'
```
