---
name:
  en: Grafana Loki
aliases:
  - loki
  - logql
  - logcli
category:
  main: observability
  sub: logging
tags:
  - oss
  - self-hosted
  - server
icon: devicon:grafanaloki/grafanaloki-original.svg
summary:
  ja: ラベルだけをインデックスする軽量なログ集約システム。Prometheus 風のラベルと LogQL で検索し、Grafana で可視化する。AGPLv3。収集エージェントは Promtail から Grafana Alloy へ移行（Promtail は 2026 年 3 月で EOL）。
  en: Like Prometheus, but for logs.
useCases:
  - Grafana で既にメトリクスを見ていてログも同じ画面で扱いたいとき
  - 全文インデックスを作らずにログ保存コストを抑えたいとき
  - Kubernetes の Pod ログをラベルで絞り込んで調べたいとき
links:
  website: https://grafana.com/oss/loki/
  repo: https://github.com/grafana/loki
  docs: https://grafana.com/docs/loki/latest/
sources:
  github: grafana/loki
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - elastic-stack
  pairs:
    - fluent-bit
---

### 起動

単一バイナリ構成（同梱の local-config で起動、API は :3100）

```sh
docker run -d --name loki -p 3100:3100 grafana/loki:latest
curl -s localhost:3100/ready
```

Helm（チャートは grafana-community リポジトリへ移管済み）

```sh
helm repo add grafana-community https://grafana-community.github.io/helm-charts
helm install loki grafana-community/loki -n logging --create-namespace -f values.yaml
```

### HTTP API でログを送る

```sh
curl -H "Content-Type: application/json" -X POST localhost:3100/loki/api/v1/push \
  --data-raw '{"streams":[{"stream":{"app":"demo"},"values":[["'"$(date +%s%N)"'","hello loki"]]}]}'
```

### LogQL

ラベルで絞り込み + 文字列フィルタ

```text
{app="nginx", env="prod"} |= "error" != "healthcheck"
```

JSON をパースしてフィールドで絞り込み

```text
{app="api"} | json | status >= 500 | line_format "{{.method}} {{.path}} {{.status}}"
```

1分あたりのエラー行数（アプリ別）

```text
sum by (app) (count_over_time({env="prod"} |= "error" [1m]))
```

logfmt のレイテンシ p99

```text
quantile_over_time(0.99, {app="api"} | logfmt | unwrap duration_ms [5m]) by (path)
```

### logcli

```sh
export LOKI_ADDR=http://localhost:3100
logcli labels app
logcli query '{app="nginx"} |= "error"' --since=1h --limit=100
logcli query --tail '{app="api"}'
```
