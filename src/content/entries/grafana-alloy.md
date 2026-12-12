---
name:
  en: Grafana Alloy
aliases:
  - alloy
  - Grafana Agent
category:
  main: observability
  sub: tracing
tags:
  - oss
  - cli
  - server
summary:
  ja: Grafana Labs 製の OpenTelemetry Collector ディストリビューション。メトリクス・ログ・トレース・プロファイルを 1 つのエージェントで収集・加工し、Prometheus／Loki／Tempo／Pyroscope や OTLP 送信先へ送る。.alloy ファイルで構成し、Grafana Agent と Promtail の後継（どちらも EOL）。Apache-2.0。
  en: OpenTelemetry Collector distribution with programmable pipelines.
useCases:
  - メトリクス・ログ・トレースの収集を1つのエージェントにまとめたいとき
  - Promtail や Grafana Agent から後継のエージェントへ移行したいとき
  - Loki や Tempo など Grafana のスタックへテレメトリを送りたいとき
links:
  website: https://grafana.com/oss/alloy-opentelemetry-collector/
  repo: https://github.com/grafana/alloy
  docs: https://grafana.com/docs/alloy/latest/
sources:
  github: grafana/alloy
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - fluent-bit
  pairs:
    - loki
    - prometheus
    - opentelemetry
---

### 起動

デバッグ用 UI は http://localhost:12345

```sh
alloy run config.alloy
```

```sh
docker run -v "$(pwd)/config.alloy:/etc/alloy/config.alloy" -p 12345:12345 \
  grafana/alloy:latest \
  run --server.http.listen-addr=0.0.0.0:12345 --storage.path=/var/lib/alloy/data /etc/alloy/config.alloy
```

### config.alloy

ホストのメトリクスを Prometheus へ、ログファイルを Loki へ送る

```text
prometheus.exporter.unix "node" { }

prometheus.scrape "node" {
  targets    = prometheus.exporter.unix.node.targets
  forward_to = [prometheus.remote_write.default.receiver]
}

prometheus.remote_write "default" {
  endpoint {
    url = "http://prometheus:9090/api/v1/write"
  }
}

local.file_match "logs" {
  path_targets = [{"__path__" = "/var/log/*.log"}]
}

loki.source.file "logs" {
  targets    = local.file_match.logs.targets
  forward_to = [loki.write.default.receiver]
}

loki.write "default" {
  endpoint {
    url = "http://loki:3100/loki/api/v1/push"
  }
}
```

### 既存設定からの変換

```sh
alloy convert --source-format=promtail --output=config.alloy promtail.yaml
alloy convert --source-format=otelcol  --output=config.alloy otelcol.yaml
alloy fmt config.alloy
```
