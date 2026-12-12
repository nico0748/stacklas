---
name:
  en: Jaeger
aliases:
  - jaegertracing
category:
  main: observability
  sub: tracing
tags:
  - oss
  - self-hosted
  - server
icon: devicon:jaegertracing/jaegertracing-original.svg
summary:
  ja: 分散トレーシングの収集・保存・可視化基盤。v2 は OpenTelemetry Collector ベースになり OTLP をネイティブに受信する（v1 は 2025 年末でサポート終了）。CNCF Graduated、Apache-2.0。
  en: Open source, distributed tracing platform.
useCases:
  - マイクロサービス間のリクエストの流れをトレースで可視化したいとき
  - OpenTelemetry で計装したアプリのトレースを OSS で保存したいとき
  - ローカル開発で手軽に分散トレースを確認したいとき
links:
  website: https://www.jaegertracing.io/
  repo: https://github.com/jaegertracing/jaeger
  docs: https://www.jaegertracing.io/docs/latest/
sources:
  github: jaegertracing/jaeger
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - go
  - typescript
relations:
  pairs:
    - kubernetes
---

### All-in-one で起動

UI・Collector・インメモリストレージを1コンテナで（UI は http://localhost:16686）

```sh
docker run --rm --name jaeger \
  -p 16686:16686 \
  -p 4317:4317 \
  -p 4318:4318 \
  jaegertracing/jaeger:latest
```

### アプリからトレースを送る

OpenTelemetry SDK の送信先を Jaeger の OTLP エンドポイントにする

```sh
export OTEL_SERVICE_NAME=myapp
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
```

### 設定ファイルで起動（v2）

v2 は OpenTelemetry Collector 形式の YAML で構成する（ストレージ別のサンプルはリポジトリの `cmd/jaeger/config-*.yaml`）

```sh
docker run --rm -v ./config.yaml:/etc/jaeger/config.yaml \
  -p 16686:16686 -p 4317:4317 -p 4318:4318 \
  jaegertracing/jaeger:latest --config /etc/jaeger/config.yaml
```

### デモアプリ（HotROD）

```sh
curl -O https://raw.githubusercontent.com/jaegertracing/jaeger/refs/heads/main/examples/hotrod/docker-compose.yml
docker compose -f docker-compose.yml up
# Jaeger UI: http://localhost:16686 / HotROD: http://localhost:8080
```
