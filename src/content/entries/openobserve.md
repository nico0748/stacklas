---
name:
  en: OpenObserve
aliases:
  - O2
  - ZincObserve
category:
  main: observability
  sub: logging
tags:
  - oss
  - self-hosted
  - saas
  - server
summary:
  ja: Rust 製のオブザーバビリティ基盤。ログ・メトリクス・トレース・RUM・セッションリプレイを単一バイナリで扱い、データを Parquet で S3 などのオブジェクトストレージに保存するため、Elasticsearch に比べてストレージコストを大きく抑えられるとされる。SQL と PromQL で検索でき、OTLP を直接受信する。旧名 ZincObserve。OSS 版は AGPLv3、Enterprise 版は商用ライセンス。
  en: Open source observability platform for logs, metrics, traces, and frontend monitoring.
useCases:
  - ログをオブジェクトストレージに置いて保存コストを下げたいとき
  - ログ・メトリクス・トレースを単一バイナリでまとめてセルフホストしたいとき
  - OpenTelemetry のデータを OTLP で直接受けて SQL で検索したいとき
links:
  website: https://openobserve.ai/
  repo: https://github.com/openobserve/openobserve
  docs: https://openobserve.ai/docs/
sources:
  github: openobserve/openobserve
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - rust
  - typescript
relations:
  alternatives:
    - elastic-stack
    - loki
    - signoz
---

### 起動

Web UI は http://localhost:5080（管理者のメール・パスワードは起動時の環境変数で決める）

```sh
docker run -d --name openobserve -p 5080:5080 -v "$PWD/data:/data" \
  -e ZO_ROOT_USER_EMAIL="root@example.com" \
  -e ZO_ROOT_USER_PASSWORD="Complexpass#123" \
  public.ecr.aws/zinclabs/openobserve:latest
```

### ログを送る

`/api/<組織>/<ストリーム>/_json` に JSON 配列を POST する

```sh
curl -u 'root@example.com:Complexpass#123' \
  http://localhost:5080/api/default/app_logs/_json \
  -d '[{"level":"error","service":"api","message":"upstream timeout"}]'
```

OpenTelemetry から送る（Basic 認証ヘッダーは「メール:パスワード」の Base64）

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:5080/api/default
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Basic <base64>"
```

### SQL で検索

```sql
SELECT service, count(*) AS errors
FROM app_logs
WHERE level = 'error'
GROUP BY service
ORDER BY errors DESC
```
