---
name:
  en: Activepieces
category:
  main: automation
  sub: workflow
tags:
  - oss
  - self-hosted
  - saas
  - freemium
  - gui
summary:
  ja: Zapier 代替を掲げるオープンソースのワークフロー自動化ツール。連携部品「Piece」を TypeScript で書け、MCP サーバーとしても公開できる。本体は MIT、ee ディレクトリは商用ライセンス。
  en: Open source AI automation platform and Zapier alternative.
useCases:
  - Zapierのような業務自動化をセルフホストで運用したいとき
  - TypeScriptで独自の連携部品を作りたいとき
  - 自動化フローをMCPサーバーとしてAIから呼び出したいとき
links:
  website: https://www.activepieces.com/
  repo: https://github.com/activepieces/activepieces
  docs: https://www.activepieces.com/docs
sources:
  github: activepieces/activepieces
license: MIT (ee 部分を除く)
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
relations:
  depends:
    - nodejs
  alternatives:
    - zapier
---

### Docker で単体起動

DB 内蔵の1コンテナ構成（http://localhost:8080）

```sh
docker run -d --name activepieces -p 8080:80 --stop-timeout 705 \
  -v ~/.activepieces:/root/.activepieces \
  -e AP_DB_TYPE=PGLITE \
  -e AP_REDIS_TYPE=MEMORY \
  -e AP_FRONTEND_URL="http://localhost:8080" \
  activepieces/activepieces:latest
```

ヘルスチェック

```sh
curl http://localhost:8080/api/v1/health
```

### Webhook トリガー

Webhook トリガーの URL に POST してフローを起動

```sh
curl -X POST http://localhost:8080/api/v1/webhooks/<FLOW_ID> \
  -H 'Content-Type: application/json' -d '{"msg":"hello"}'
```
