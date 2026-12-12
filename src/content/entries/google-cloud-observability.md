---
name:
  en: Google Cloud Observability
aliases:
  - Cloud Monitoring
  - Cloud Logging
  - Cloud Trace
  - Stackdriver
  - Ops Agent
category:
  main: observability
  sub: monitoring
tags:
  - saas
  - paid
  - cli
icon: devicon:googlecloud/googlecloud-original.svg
summary:
  ja: Google Cloud の監視スイート（旧 Stackdriver）。Cloud Monitoring（メトリクス・アラート・稼働時間チェック、PromQL 対応）、Cloud Logging（ログ収集・Log Analytics）、Cloud Trace、Cloud Profiler などからなる。GKE・Cloud Run のログとメトリクスは自動で集まり、VM には Ops Agent を入れる。
  en: Monitor, troubleshoot, and improve application performance on Google Cloud.
useCases:
  - Cloud Run や GKE のログとメトリクスをまとめて確認したいとき
  - Google Cloud のサービスにアラートや稼働時間チェックを設定したいとき
  - Cloud Trace でリクエストのレイテンシの内訳を調べたいとき
links:
  website: https://cloud.google.com/products/observability
  docs: https://cloud.google.com/stackdriver/docs
license: Proprietary
platforms:
  - linux
  - windows
  - web
relations:
  pairs:
    - opentelemetry
    - kubernetes
---

### ログを読む・書く

```sh
gcloud logging read 'resource.type="cloud_run_revision" AND severity>=ERROR' --freshness=1h --limit=20
gcloud logging write my-log "deploy finished" --severity=INFO
```

### Logging のクエリ言語

ログエクスプローラで使うフィルタ（改行は AND）

```text
resource.type="k8s_container"
resource.labels.namespace_name="prod"
severity>=ERROR
jsonPayload.message=~"timeout"
```

### Ops Agent（Compute Engine）

VM のシステムメトリクスとログを Cloud Monitoring / Logging に送る

```sh
curl -sSO https://dl.google.com/cloudagents/add-google-cloud-ops-agent-repo.sh
sudo bash add-google-cloud-ops-agent-repo.sh --also-install
```
