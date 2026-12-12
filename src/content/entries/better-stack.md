---
name:
  en: Better Stack
aliases:
  - Better Uptime
  - Logtail
  - betterstack
category:
  main: observability
  sub: monitoring
tags:
  - saas
  - freemium
icon: si:betterstack
summary:
  ja: 稼働監視（Uptime）・ステータスページ・オンコール／インシデント管理・ログ管理（旧 Logtail）・メトリクス・エラートラッキングをまとめた商用 SaaS。ログ基盤は ClickHouse ベースで SQL で検索でき、無料枠が広く個人開発やスタートアップでよく使われる。
  en: Uptime monitoring, incident management, status pages and log management in one platform.
useCases:
  - 個人開発のサービスに死活監視とステータスページを手早く用意したいとき
  - オンコール通知とインシデント管理を1つの SaaS で済ませたいとき
  - ログを SQL で検索できるホスト型ログ管理を無料枠から使いたいとき
links:
  website: https://betterstack.com/
  docs: https://betterstack.com/docs/
license: Proprietary
platforms:
  - web
relations:
  alternatives:
    - uptime-kuma
    - datadog
---

### Uptime モニターを API で作成

API トークンはチームの設定画面で発行する

```sh
curl -X POST https://uptime.betterstack.com/api/v2/monitors \
  -H "Authorization: Bearer $BETTERSTACK_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"monitor_type": "status", "url": "https://example.com", "pronounceable_name": "Example site"}'
```

### ログを HTTP で送る

ソースを作成すると、ソーストークンと取り込み用ホスト（`<INGESTING_HOST>`）が表示される

```sh
curl -X POST "https://$INGESTING_HOST" \
  -H "Authorization: Bearer $SOURCE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"dt": "'"$(date -u +'%Y-%m-%d %T UTC')"'", "message": "Hello from curl"}'
```
