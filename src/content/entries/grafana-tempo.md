---
name:
  en: Grafana Tempo
aliases:
  - tempo
  - TraceQL
category:
  main: observability
  sub: tracing
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: Grafana Labs 製の分散トレーシングバックエンド。トレースを S3／GCS などのオブジェクトストレージに Parquet で保存するだけなので大量のトレースを安価に保持でき、TraceQL で検索・集計し、トレースからメトリクスやサービスグラフも生成できる。OTLP・Jaeger・Zipkin 形式を受信。3.0（2026年）で ingester を廃止し、分散構成は Kafka 互換キューを使う新アーキテクチャになった。AGPLv3。
  en: High volume, minimal dependency distributed tracing backend.
useCases:
  - 大量のトレースをオブジェクトストレージに安く保存したいとき
  - TraceQL でトレースを条件検索・集計したいとき
  - Grafana 上でログやメトリクスからトレースへ移動したいとき
links:
  website: https://grafana.com/oss/tempo/
  repo: https://github.com/grafana/tempo
  docs: https://grafana.com/docs/tempo/latest/
sources:
  github: grafana/tempo
platforms:
  - linux
languages:
  - go
relations:
  alternatives:
    - jaeger
  pairs:
    - grafana
    - opentelemetry
---

### 単一バイナリで起動

HTTP API は :3200、OTLP は 4317（gRPC）／4318（HTTP）

```sh
docker run -d --name tempo -p 3200:3200 -p 4317:4317 -p 4318:4318 \
  -v "$(pwd)/tempo.yaml:/etc/tempo.yaml" \
  grafana/tempo:latest -config.file=/etc/tempo.yaml
```

`tempo.yaml`（ローカルディスクに保存する最小構成）

```yaml
server:
  http_listen_port: 3200

distributor:
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: "0.0.0.0:4317"
        http:
          endpoint: "0.0.0.0:4318"

storage:
  trace:
    backend: local
    wal:
      path: /var/tempo/wal
    local:
      path: /var/tempo/blocks
```

### TraceQL

Grafana の Explore で Tempo データソースを選んで実行する

```text
{ resource.service.name = "checkout" && span.http.status_code >= 500 }
{ span.db.system = "postgresql" && duration > 500ms }
{ resource.service.name = "api" } | rate() by (span.http.route)
```

### Kubernetes

分散構成のチャートは grafana-community リポジトリへ移管済み

```sh
helm repo add grafana-community https://grafana-community.github.io/helm-charts
helm install tempo grafana-community/tempo-distributed -n tracing --create-namespace
```
