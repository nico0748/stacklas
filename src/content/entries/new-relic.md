---
name:
  en: New Relic
aliases:
  - newrelic
  - nrql
category:
  main: observability
  sub: monitoring
tags:
  - saas
  - freemium
icon: devicon:newrelic/newrelic-original.svg
summary:
  ja: APM・インフラ・ログ・ブラウザ監視を統合した商用オブザーバビリティ SaaS。データ取り込み量とユーザー数で課金され、無料枠あり。NRQL で全テレメトリを横断検索できる。
  en: Full-stack observability platform with APM, infrastructure, logs and more.
useCases:
  - アプリの APM で遅いトランザクションや外部呼び出しを調べたいとき
  - NRQL で全テレメトリを横断して集計したいとき
  - 無料枠の範囲で商用のオブザーバビリティ SaaS を試したいとき
links:
  website: https://newrelic.com/
  docs: https://docs.newrelic.com/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - go
  - java
  - python
  - javascript
relations:
  pairs:
    - opentelemetry
---

### ガイド付きインストール

New Relic CLI でホストに Infrastructure エージェント等を導入

```sh
curl -Ls https://download.newrelic.com/install/newrelic-cli/scripts/install.sh | bash && \
  sudo NEW_RELIC_API_KEY=<USER_KEY> NEW_RELIC_ACCOUNT_ID=<ACCOUNT_ID> /usr/local/bin/newrelic install
```

### APM エージェント

Python

```sh
pip install newrelic
newrelic-admin generate-config <LICENSE_KEY> newrelic.ini
NEW_RELIC_CONFIG_FILE=newrelic.ini newrelic-admin run-program python app.py
```

Node.js

```sh
npm install newrelic
NEW_RELIC_APP_NAME=myapp NEW_RELIC_LICENSE_KEY=<LICENSE_KEY> node -r newrelic app.js
```

### NRQL

エンドポイント別の平均レスポンスタイム

```sql
SELECT average(duration) FROM Transaction FACET name SINCE 1 hour ago TIMESERIES
```

エラー率と p95

```sql
SELECT percentage(count(*), WHERE error IS true), percentile(duration, 95)
FROM Transaction WHERE appName = 'myapp' SINCE 30 minutes ago
```
