---
name:
  en: Graylog
aliases:
  - graylog2
  - Graylog Open
  - GELF
category:
  main: observability
  sub: logging
tags:
  - self-hosted
  - server
  - freemium
icon: si:graylog
summary:
  ja: ログの集中管理・検索・アラート・ダッシュボードを Web UI で提供するログ管理基盤。Syslog・GELF・Beats などで受信し、ストリームとパイプラインルールで振り分け・加工する。保存先は OpenSearch（Graylog Data Node）、設定は MongoDB。SIEM 用途の Graylog Security もある。無償版 Graylog Open は SSPL（OSI 承認の OSS ではない）で、上位機能は商用版。
  en: Centralized log management, search and analysis platform.
useCases:
  - 社内の複数サーバーの Syslog を1か所に集めて Web UI で検索したいとき
  - 受信したログをルールで振り分け・加工してからアラートを出したいとき
  - Elasticsearch を直接触らずに GUI 中心でログ基盤を運用したいとき
links:
  website: https://graylog.org/
  repo: https://github.com/Graylog2/graylog2-server
  docs: https://go2docs.graylog.org/current/
sources:
  github: Graylog2/graylog2-server
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
license: SSPL-1.0
platforms:
  - linux
  - web
languages:
  - java
  - typescript
relations:
  alternatives:
    - elastic-stack
    - loki
---

### Docker Compose で試す

`GRAYLOG_PASSWORD_SECRET` と `GRAYLOG_ROOT_PASSWORD_SHA2` を設定しないと起動しない。Web UI は http://localhost:9000

```sh
git clone https://github.com/Graylog2/docker-compose.git
cd docker-compose/open-core
cp .env.example .env
echo -n 'your-admin-password' | sha256sum   # 結果を GRAYLOG_ROOT_PASSWORD_SHA2 に設定
docker compose up -d
```

### GELF でログを送る

Web UI の System → Inputs で「GELF UDP」入力（:12201）を作成してから送る

```sh
echo -n '{"version":"1.1","host":"web01","short_message":"payment timeout","level":3,"_service":"checkout"}' \
  | nc -w1 -u localhost 12201
```

### 検索クエリ

```text
source:web01 AND level:<=3
_service:checkout AND NOT message:healthcheck
http_status:[500 TO 599]
```
