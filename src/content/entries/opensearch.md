---
name:
  en: OpenSearch
aliases:
  - OpenSearch Dashboards
  - Amazon OpenSearch Service
category:
  main: observability
  sub: logging
tags:
  - oss
  - self-hosted
  - server
icon: si:opensearch
summary:
  ja: Elasticsearch 7.10 からフォークした Apache-2.0 の検索・分析エンジンと可視化ツール OpenSearch Dashboards。ログ分析・全文検索・ベクトル検索に使え、PPL／SQL でも問い合わせられる。2024 年に Linux Foundation 傘下の財団へ移管。マネージド版は Amazon OpenSearch Service。
  en: Open source distributed and RESTful search and analytics engine.
useCases:
  - Apache-2.0 のライセンスでログ分析・全文検索基盤を構築したいとき
  - AWS のマネージドサービスで検索・ログ分析クラスタを運用したいとき
  - 全文検索とベクトル検索を同じエンジンで扱いたいとき
links:
  website: https://opensearch.org/
  repo: https://github.com/opensearch-project/OpenSearch
  docs: https://docs.opensearch.org/
sources:
  github: opensearch-project/OpenSearch
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
relations:
  alternatives:
    - elastic-stack
  pairs:
    - fluent-bit
    - graylog
---

### 起動

セキュリティプラグインが既定で有効なので、初期管理者パスワード（強度チェックあり）が必須

```sh
docker run -d --name opensearch -p 9200:9200 -p 9600:9600 \
  -e "discovery.type=single-node" \
  -e "OPENSEARCH_INITIAL_ADMIN_PASSWORD=$OS_PASSWORD" \
  opensearchproject/opensearch:latest
curl -ku "admin:$OS_PASSWORD" https://localhost:9200
```

OpenSearch Dashboards（http://localhost:5601）

```sh
docker run -d --name opensearch-dashboards -p 5601:5601 --link opensearch \
  -e 'OPENSEARCH_HOSTS=["https://opensearch:9200"]' \
  opensearchproject/opensearch-dashboards:latest
```

### ドキュメントの投入と検索

```sh
curl -ku "admin:$OS_PASSWORD" -X POST "https://localhost:9200/logs-app/_doc" \
  -H 'Content-Type: application/json' \
  -d '{"@timestamp":"2026-12-01T09:00:00Z","level":"error","msg":"payment timeout"}'

curl -ku "admin:$OS_PASSWORD" "https://localhost:9200/logs-app/_search?q=level:error&pretty"
```

### PPL（パイプ型クエリ言語）

```sh
curl -ku "admin:$OS_PASSWORD" -X POST https://localhost:9200/_plugins/_ppl \
  -H 'Content-Type: application/json' \
  -d '{"query": "source=logs-app | where level = '\''error'\'' | stats count() by msg"}'
```
