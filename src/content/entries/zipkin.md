---
name:
  en: Zipkin
aliases:
  - openzipkin
category:
  main: observability
  sub: tracing
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: Twitter 発の分散トレーシングシステム。収集・保存・検索 UI を備え、Java 界隈で長く使われ、B3 ヘッダーも広く対応している。保存先はメモリ・Cassandra・Elasticsearch・MySQL。OpenTelemetry の Zipkin エクスポーターは 2025 年 12 月に非推奨となり、新規は OTLP 推奨。Apache-2.0。
  en: A distributed tracing system.
useCases:
  - B3 ヘッダーを使う既存の Java サービスでトレースを集めたいとき
  - シンプルな UI で分散トレースを検索したいとき
  - Spring 系のアプリで手軽に分散トレーシングを始めたいとき
links:
  website: https://zipkin.io/
  repo: https://github.com/openzipkin/zipkin
  docs: https://zipkin.io/pages/quickstart.html
sources:
  github: openzipkin/zipkin
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - java
  - typescript
relations:
  alternatives:
    - jaeger
    - grafana-tempo
---

### 起動

UI は http://localhost:9411/zipkin

```sh
docker run -d -p 9411:9411 openzipkin/zipkin
```

Java で直接起動

```sh
curl -sSL https://zipkin.io/quickstart.sh | bash -s
java -jar zipkin.jar
```

### ストレージを指定

環境変数で保存先を切り替える（既定はメモリ）

```sh
docker run -d -p 9411:9411 \
  -e STORAGE_TYPE=elasticsearch -e ES_HOSTS=http://elasticsearch:9200 \
  openzipkin/zipkin
```

### API

```sh
curl -s http://localhost:9411/api/v2/services
curl -s 'http://localhost:9411/api/v2/traces?serviceName=frontend&limit=10'
```
