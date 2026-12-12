---
name:
  en: AWS X-Ray
aliases:
  - X-Ray
  - aws-xray-daemon
  - ADOT
category:
  main: observability
  sub: tracing
tags:
  - saas
  - paid
  - cli
summary:
  ja: AWS の分散トレーシングサービス。Lambda・API Gateway・ECS などのリクエストを追跡し、サービスマップとレイテンシ分布を CloudWatch コンソールで表示する。X-Ray SDK とデーモンは 2026 年 2 月 25 日からメンテナンスモード（セキュリティ修正のみ）になり、計装は OpenTelemetry（AWS Distro for OpenTelemetry など）への移行が推奨されている。
  en: Analyze and debug production, distributed applications.
useCases:
  - Lambda や API Gateway をまたぐリクエストの遅延を追いたいとき
  - AWS 上のサービス間の呼び出しをサービスマップで確認したいとき
  - 既存の X-Ray 計装を保守しつつ OpenTelemetry への移行を検討するとき
links:
  website: https://aws.amazon.com/xray/
  docs: https://docs.aws.amazon.com/xray/
license: Proprietary
platforms:
  - linux
  - windows
  - web
relations:
  pairs:
    - aws-cloudwatch
    - opentelemetry
  alternatives:
    - jaeger
---

### OpenTelemetry Collector（ADOT）から送る

`awsxray` エクスポーターで OTLP のトレースを X-Ray 形式に変換して送る

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317

exporters:
  awsxray:
    region: ap-northeast-1

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [awsxray]
```

### CLI でトレースを検索

```sh
aws xray get-trace-summaries \
  --start-time $(date -d '-15 min' +%s) --end-time $(date +%s) \
  --filter-expression 'service("order-api") AND responsetime > 1'
aws xray batch-get-traces --trace-ids <trace-id>
aws xray get-service-graph --start-time $(date -d '-1 hour' +%s) --end-time $(date +%s)
```
