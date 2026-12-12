---
name:
  en: Grafana Mimir
aliases:
  - mimir
  - mimirtool
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: Prometheus メトリクスを水平スケール・マルチテナント・長期保存するための分散 TSDB。Cortex から派生して Grafana Labs が開発し、Grafana Cloud Metrics の基盤でもある。3.0（2025年11月）で Kafka を挟んで書き込みと読み出しを分離する ingest storage アーキテクチャと新クエリエンジン（MQE）を導入。AGPLv3。
  en: Horizontally scalable, highly available, multi-tenant, long-term storage for Prometheus.
useCases:
  - Prometheus のメトリクスを長期間保存して横断的にクエリしたいとき
  - 複数チームのメトリクスをマルチテナントで1つの基盤に集めたいとき
  - 単体の Prometheus では収まらない規模までメトリクスを拡張したいとき
links:
  website: https://grafana.com/oss/mimir/
  repo: https://github.com/grafana/mimir
  docs: https://grafana.com/docs/mimir/latest/
sources:
  github: grafana/mimir
platforms:
  - linux
languages:
  - go
relations:
  pairs:
    - prometheus
    - grafana
    - kubernetes
---

### Kubernetes へ導入

マイクロサービス構成の公式 Helm チャート

```sh
helm repo add grafana https://grafana.github.io/helm-charts
helm install mimir grafana/mimir-distributed -n mimir --create-namespace
```

### Prometheus から書き込む

マルチテナント時は `X-Scope-OrgID` ヘッダーでテナントを指定する

```yaml
# prometheus.yml
remote_write:
  - url: http://mimir:8080/api/v1/push   # Helm 構成では gateway の Service を指定
    headers:
      X-Scope-OrgID: team-a
```

Grafana からは「Prometheus」データソースとして `http://mimir:8080/prometheus` を指定する

### mimirtool

ルール・Alertmanager 設定の投入や、使われていないメトリクスの分析を行う CLI

```sh
mimirtool rules load rules.yaml --address=http://mimir:8080 --id=team-a
mimirtool alertmanager load alertmanager.yaml --address=http://mimir:8080 --id=team-a
mimirtool analyze grafana --address=http://grafana:3000 --key=$GRAFANA_API_KEY
```
