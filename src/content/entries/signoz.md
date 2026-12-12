---
name:
  en: SigNoz
aliases:
  - signoz
  - foundryctl
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - saas
  - freemium
summary:
  ja: OpenTelemetry ネイティブのオールインワン・オブザーバビリティ基盤。APM・分散トレース・ログ・メトリクス・ダッシュボード・アラートを 1 つの UI で扱い、保存先に ClickHouse を使う。Datadog／New Relic の OSS 代替としてよく挙がる。セルフホストは Foundry（foundryctl）で導入し、クラウド版もある。MIT（ee/ ディレクトリは商用ライセンス）。
  en: Open-source, OpenTelemetry-native observability platform with logs, metrics, and traces in a single app.
useCases:
  - Datadog のような APM とログをセルフホストの OSS で揃えたいとき
  - OpenTelemetry で計装したアプリのトレースを1つの UI で見たいとき
  - トレース・ログ・メトリクスを相互に行き来して原因を追いたいとき
links:
  website: https://signoz.io/
  repo: https://github.com/SigNoz/signoz
  docs: https://signoz.io/docs/
sources:
  github: SigNoz/signoz
license: MIT (ee/ は商用)
platforms:
  - linux
  - macos
  - web
languages:
  - go
  - typescript
relations:
  alternatives:
    - datadog
    - new-relic
    - grafana
  pairs:
    - opentelemetry
---

### セルフホスト（Foundry）

旧来の `install.sh` / docker-compose 構成は非推奨になり、Foundry 経由で導入する（UI は http://localhost:8080）

```sh
curl -fsSL https://signoz.io/foundry.sh | bash
```

`casting.yaml`

```yaml
apiVersion: v1alpha1
metadata:
  name: signoz
spec:
  deployment:
    mode: docker
    flavor: compose
```

```sh
foundryctl cast -f casting.yaml
```

### アプリからテレメトリを送る

OpenTelemetry の OTLP エンドポイント（4317 gRPC / 4318 HTTP）へ送るだけ

```sh
export OTEL_SERVICE_NAME=myapp
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
opentelemetry-instrument python app.py
```

SigNoz Cloud に送る場合

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=https://ingest.<region>.signoz.cloud:443
export OTEL_EXPORTER_OTLP_HEADERS="signoz-ingestion-key=<INGESTION_KEY>"
```
