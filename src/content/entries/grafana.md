---
name:
  en: Grafana
aliases:
  - grafana-server
  - Grafana Cloud
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
  - freemium
icon: devicon:grafana/grafana-original.svg
summary:
  ja: Prometheus・Loki・Elasticsearch・各種DBなど多数のデータソースを可視化するダッシュボード／アラート基盤。AGPLv3。マネージド版の Grafana Cloud もある。
  en: The open and composable observability and data visualization platform.
useCases:
  - Prometheus などのメトリクスをダッシュボードで可視化したいとき
  - 複数のデータソースを1つの画面にまとめて表示したいとき
  - メトリクスの閾値を超えたら Slack などへアラートを送りたいとき
links:
  website: https://grafana.com/oss/grafana/
  repo: https://github.com/grafana/grafana
  docs: https://grafana.com/docs/grafana/latest/
sources:
  github: grafana/grafana
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - go
  - typescript
relations:
  pairs:
    - prometheus
    - loki
    - jaeger
---

### 起動

Docker で起動（http://localhost:3000、初期ログイン admin / admin）

```sh
docker run -d --name grafana -p 3000:3000 -v grafana-storage:/var/lib/grafana grafana/grafana
```

Helm（チャートは grafana-community リポジトリへ移管済み）

```sh
helm repo add grafana-community https://grafana-community.github.io/helm-charts
helm install grafana grafana-community/grafana -n monitoring --create-namespace
```

### データソースのプロビジョニング

`/etc/grafana/provisioning/datasources/` に置く YAML

```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
  - name: Loki
    type: loki
    access: proxy
    url: http://loki:3100
```

### 環境変数での設定

`grafana.ini` の `[section] key` は `GF_<SECTION>_<KEY>` で上書きできる

```sh
docker run -d -p 3000:3000 \
  -e GF_SECURITY_ADMIN_PASSWORD=secret \
  -e GF_AUTH_ANONYMOUS_ENABLED=true \
  grafana/grafana
```
