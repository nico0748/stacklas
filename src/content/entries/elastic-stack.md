---
name:
  en: Elastic Stack
aliases:
  - ELK
  - ELK Stack
  - Elasticsearch
  - Logstash
  - Kibana
  - ES|QL
category:
  main: observability
  sub: logging
tags:
  - oss
  - self-hosted
  - server
  - freemium
icon: si:elasticstack
summary:
  ja: Elasticsearch（検索・分析）・Logstash（取り込み）・Kibana（可視化）からなるログ分析基盤（ELK）。2021 年に Apache-2.0 から SSPL / Elastic License 2.0 へ変更され、2024 年に AGPLv3 も選択肢に加わった。フォークに OpenSearch がある。
  en: Elasticsearch, Logstash, and Kibana — search, ingest, and visualize your data.
useCases:
  - 大量のアプリログを全文検索して分析したいとき
  - Kibanaのダッシュボードでログやメトリクスを可視化したいとき
  - 複数サーバーのログを集約して障害調査を速くしたいとき
links:
  website: https://www.elastic.co/elastic-stack
  repo: https://github.com/elastic/elasticsearch
  docs: https://www.elastic.co/docs
sources:
  github: elastic/elasticsearch
license: AGPL-3.0 / SSPL-1.0 / Elastic-2.0
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
  - typescript
relations:
  pairs:
    - fluent-bit
---

### ローカルで起動（start-local）

Docker で Elasticsearch + Kibana を起動する公式スクリプト（開発用。認証情報は `elastic-start-local/.env` に生成される）

```sh
curl -fsSL https://elastic.co/start-local | sh
# Kibana: http://localhost:5601 / Elasticsearch: http://localhost:9200
```

### REST API

```sh
source elastic-start-local/.env
curl -u elastic:$ES_LOCAL_PASSWORD "localhost:9200/_cat/indices?v"

# ドキュメント投入と検索
curl -u elastic:$ES_LOCAL_PASSWORD -X POST "localhost:9200/logs-demo/_doc" \
  -H 'Content-Type: application/json' -d '{"@timestamp":"2026-12-01T00:00:00Z","level":"error","msg":"boom"}'
curl -u elastic:$ES_LOCAL_PASSWORD "localhost:9200/logs-demo/_search?q=level:error&pretty"
```

### ES|QL

直近1時間のエラーをサービス別に集計（Kibana Discover や `POST /_query` で実行）

```text
FROM logs-*
| WHERE @timestamp > NOW() - 1 hour AND log.level == "error"
| STATS errors = COUNT(*) BY service.name
| SORT errors DESC
| LIMIT 10
```

### KQL（Kibana の検索バー）

```text
service.name : "api" and log.level : "error" and not url.path : "/health*"
```

### Logstash パイプライン

```text
input  { beats { port => 5044 } }
filter { grok { match => { "message" => "%{COMBINEDAPACHELOG}" } } }
output { elasticsearch { hosts => ["http://localhost:9200"] index => "weblogs-%{+YYYY.MM.dd}" } }
```
