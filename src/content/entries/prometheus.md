---
name:
  en: Prometheus
aliases:
  - promql
  - promtool
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
icon: devicon:prometheus/prometheus-original.svg
summary:
  ja: Pull 型でメトリクスを収集する時系列DB兼監視システム。PromQL による集計とアラートルールを備え、Kubernetes 監視の事実上の標準。CNCF Graduated。
  en: Open-source monitoring system and time series database.
useCases:
  - Kubernetes クラスタのメトリクスを収集してアラートを出したいとき
  - PromQL でメトリクスを柔軟に集計したいとき
  - アプリに exporter を用意して Pull 型で監視したいとき
links:
  website: https://prometheus.io/
  repo: https://github.com/prometheus/prometheus
  docs: https://prometheus.io/docs/
sources:
  github: prometheus/prometheus
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  pairs:
    - kubernetes
    - helm
---

### 起動

設定ファイルをマウントして起動（http://localhost:9090）

```sh
docker run -d -p 9090:9090 -v ./prometheus.yml:/etc/prometheus/prometheus.yml prom/prometheus
```

Kubernetes では kube-prometheus-stack（Prometheus Operator + Grafana + Alertmanager）

```sh
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm install kps prometheus-community/kube-prometheus-stack -n monitoring --create-namespace
```

### prometheus.yml

```yaml
global:
  scrape_interval: 15s
scrape_configs:
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]
rule_files:
  - alerts.yml
```

設定・ルールの検証

```sh
promtool check config prometheus.yml
promtool check rules alerts.yml
```

### PromQL

5分間のリクエスト毎秒（ジョブ別）

```text
sum by (job) (rate(http_requests_total[5m]))
```

エラー率

```text
sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
```

レイテンシの p95（ヒストグラム）

```text
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

停止中のターゲット / CPU 使用率（node_exporter）

```text
up == 0
100 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100
```

### アラートルール

```yaml
groups:
  - name: example
    rules:
      - alert: InstanceDown
        expr: up == 0
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.instance }} is down"
```
