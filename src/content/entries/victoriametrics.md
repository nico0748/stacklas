---
name:
  en: VictoriaMetrics
aliases:
  - victoria-metrics
  - vmagent
  - VictoriaLogs
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
icon: si:victoriametrics
summary:
  ja: 高速で省メモリ・省ディスクな時系列DB兼監視基盤。Prometheus の remote_write と PromQL（拡張版の MetricsQL）に対応し、単一バイナリでもクラスタ構成でも動く。収集エージェント vmagent やログ用の VictoriaLogs もある。Apache-2.0（ダウンサンプリング等の一部機能は Enterprise 版）。
  en: Fast, cost-effective monitoring solution and time series database.
useCases:
  - Prometheus より少ないメモリとディスクでメトリクスを保存したいとき
  - Prometheus の remote_write 先として長期保存を用意したいとき
  - 単一バイナリで手軽に始めて後からクラスタ構成へ拡張したいとき
links:
  website: https://victoriametrics.com/
  repo: https://github.com/VictoriaMetrics/VictoriaMetrics
  docs: https://docs.victoriametrics.com/
sources:
  github: VictoriaMetrics/VictoriaMetrics
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - prometheus
    - grafana-mimir
    - thanos
  pairs:
    - grafana
---

### 起動（シングルノード）

HTTP API と Web UI（http://localhost:8428/vmui）は :8428

```sh
docker run -d --name victoria-metrics -p 8428:8428 \
  -v vm-data:/victoria-metrics-data \
  victoriametrics/victoria-metrics:latest -retentionPeriod=90d
```

Prometheus 形式の scrape 設定をそのまま読ませて自分で収集する

```sh
victoria-metrics-prod -promscrape.config=prometheus.yml -retentionPeriod=1y
```

### Prometheus から書き込む

```yaml
# prometheus.yml
remote_write:
  - url: http://victoria-metrics:8428/api/v1/write
```

### クエリ

Prometheus 互換 API なので、Grafana からは「Prometheus」データソースとして `http://victoria-metrics:8428` を指定すればよい

```sh
curl -s http://localhost:8428/api/v1/query --data-urlencode 'query=sum(rate(http_requests_total[5m])) by (job)'
curl -s http://localhost:8428/api/v1/export -d 'match[]=up' > up.jsonl   # 生データのエクスポート
```
