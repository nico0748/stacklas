---
name:
  en: OpenTelemetry
aliases:
  - otel
  - otelcol
  - OpenTelemetry Collector
category:
  main: observability
  sub: tracing
tags:
  - oss
  - spec
  - library
icon: devicon:opentelemetry/opentelemetry-original.svg
summary:
  ja: トレース・メトリクス・ログを収集・送信するためのベンダー中立な仕様・SDK・Collector 群。OTLP で Jaeger・Prometheus・各種 SaaS へ送れる。CNCF プロジェクト、Apache-2.0。
  en: High-quality, ubiquitous, and portable telemetry to enable effective observability.
useCases:
  - 特定ベンダーに縛られずにアプリを計装したいとき
  - トレース・メトリクス・ログの送信先を後から切り替えたいとき
  - Collector でテレメトリを受けて複数の宛先へ振り分けたいとき
links:
  website: https://opentelemetry.io/
  repo: https://github.com/open-telemetry/opentelemetry-collector
  docs: https://opentelemetry.io/docs/
sources:
  github: open-telemetry/opentelemetry-collector
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - python
  - javascript
  - java
  - yaml
relations:
  pairs:
    - prometheus
    - jaeger
---

### Python の自動計装

コードを変えずに計装（Flask・requests 等の計装ライブラリを自動導入）

```sh
pip install opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install

export OTEL_SERVICE_NAME=myapp
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317
opentelemetry-instrument python app.py
```

### Node.js の SDK 初期化

```js
// instrumentation.js（node --require ./instrumentation.js app.js）
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({ url: 'http://localhost:4318/v1/traces' }),
  instrumentations: [getNodeAutoInstrumentations()],
});
sdk.start();
```

### Collector

Contrib 版を起動（OTLP gRPC 4317 / HTTP 4318）

```sh
docker run -d -p 4317:4317 -p 4318:4318 \
  -v ./otelcol.yaml:/etc/otelcol-contrib/config.yaml \
  otel/opentelemetry-collector-contrib
```

otelcol.yaml（OTLP で受けて Jaeger へトレース、Prometheus 形式でメトリクスを公開）

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
processors:
  batch:
exporters:
  otlp/jaeger:
    endpoint: jaeger:4317
    tls:
      insecure: true
  prometheus:
    endpoint: 0.0.0.0:8889
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [batch]
      exporters: [otlp/jaeger]
    metrics:
      receivers: [otlp]
      processors: [batch]
      exporters: [prometheus]
```
