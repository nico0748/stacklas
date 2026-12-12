---
name:
  en: Gatus
aliases:
  - gatus
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: Go 製の開発者向けヘルスチェック兼ステータスページ。YAML にエンドポイントと条件（ステータスコード・応答時間・レスポンス本文・証明書の期限など）を書くだけで監視し、Slack・PagerDuty・Discord などへ通知する。HTTP 以外に TCP・ICMP・DNS も扱える。Apache-2.0。
  en: Automated developer-oriented status page.
useCases:
  - YAML にエンドポイントと条件を書くだけでヘルスチェックしたいとき
  - ステータスコードや証明書の期限まで条件にして監視したいとき
  - 監視設定を Git でコードとして管理したいとき
links:
  website: https://gatus.io/
  repo: https://github.com/TwiN/gatus
sources:
  github: TwiN/gatus
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - go
  - yaml
relations:
  alternatives:
    - uptime-kuma
    - upptime
---

### 起動

ステータスページは http://localhost:8080

```sh
docker run -d --name gatus -p 8080:8080 \
  -v "$(pwd)/config.yaml:/config/config.yaml" \
  ghcr.io/twin/gatus:stable
```

### config.yaml

```yaml
alerting:
  slack:
    webhook-url: "https://hooks.slack.com/services/XXX/YYY/ZZZ"

endpoints:
  - name: website
    group: production
    url: "https://example.com/health"
    interval: 1m
    conditions:
      - "[STATUS] == 200"
      - "[RESPONSE_TIME] < 500"
      - "[BODY].status == UP"
      - "[CERTIFICATE_EXPIRATION] > 48h"
    alerts:
      - type: slack
        send-on-resolved: true

  - name: dns
    url: "8.8.8.8"
    dns:
      query-name: "example.com"
      query-type: "A"
    conditions:
      - "[DNS_RCODE] == NOERROR"
```
