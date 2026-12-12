---
name:
  en: Honeycomb
aliases:
  - honeycomb.io
  - Refinery
category:
  main: observability
  sub: tracing
tags:
  - saas
  - freemium
summary:
  ja: 高カーディナリティ・高次元のイベントを高速に絞り込めることで知られるオブザーバビリティ SaaS。分散トレースとワイドイベントを中心に、任意の属性で GROUP BY して原因を探す「BubbleUp」や SLO 機能を持つ。OpenTelemetry（OTLP）で直接送信でき、テールサンプリング用プロキシ Refinery は OSS。無料プランあり。
  en: Observability for distributed services, built for high-cardinality, high-dimensionality data.
useCases:
  - ユーザー ID など高カーディナリティな属性で本番の問題を絞り込みたいとき
  - ワイドイベントを GROUP BY して原因を探りたいとき
  - OpenTelemetry のトレースを SaaS に送って SLO を管理したいとき
links:
  website: https://www.honeycomb.io/
  repo: https://github.com/honeycombio/refinery
  docs: https://docs.honeycomb.io/
license: Proprietary
platforms:
  - web
relations:
  pairs:
    - opentelemetry
  alternatives:
    - datadog
---

### OpenTelemetry から送る

API キーは環境（Environment）ごとに発行する。EU リージョンは `https://api.eu1.honeycomb.io`

```sh
export OTEL_SERVICE_NAME=checkout
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_ENDPOINT=https://api.honeycomb.io
export OTEL_EXPORTER_OTLP_HEADERS="x-honeycomb-team=<API_KEY>"
opentelemetry-instrument python app.py
```

### OpenTelemetry Collector 経由

```yaml
exporters:
  otlp/honeycomb:
    endpoint: api.honeycomb.io:443
    headers:
      x-honeycomb-team: ${env:HONEYCOMB_API_KEY}

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp/honeycomb]
```
