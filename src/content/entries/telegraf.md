---
name:
  en: Telegraf
aliases:
  - telegraf
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - cli
  - server
summary:
  ja: InfluxData 製のプラグイン駆動型メトリクス収集エージェント。CPU・Docker・MySQL・SNMP・MQTT などの入力と、InfluxDB・Prometheus・Kafka・各種 SaaS への出力を TOML で組み合わせる（公式プラグインは 400 以上）。単一バイナリで動き、InfluxDB 以外の基盤とも使える。MIT。
  en: Agent for collecting, processing, aggregating, and writing metrics, logs, and other arbitrary data.
useCases:
  - SNMP や MySQL などから TOML の設定だけでメトリクスを集めたいとき
  - 収集したメトリクスを InfluxDB や Kafka へ送りたいとき
  - 単一バイナリのエージェントを多数のホストに配りたいとき
links:
  website: https://www.influxdata.com/time-series-platform/telegraf/
  repo: https://github.com/influxdata/telegraf
  docs: https://docs.influxdata.com/telegraf/v1/
sources:
  github: influxdata/telegraf
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  pairs:
    - influxdb
    - grafana
  alternatives:
    - fluent-bit
---

### 設定ファイルの生成と試運転

```sh
# 必要なプラグインだけを含むサンプル設定を生成
telegraf --input-filter cpu:mem:disk:docker --output-filter influxdb_v2:prometheus_client config > telegraf.conf
# 1 回だけ収集して標準出力へ（送信はしない）
telegraf --config telegraf.conf --test
telegraf --config telegraf.conf
```

### telegraf.conf

```toml
[agent]
  interval = "10s"

[[inputs.cpu]]
  percpu = false
  totalcpu = true

[[inputs.docker]]
  endpoint = "unix:///var/run/docker.sock"

# Prometheus からスクレイプさせる（:9273/metrics）
[[outputs.prometheus_client]]
  listen = ":9273"

[[outputs.influxdb_v2]]
  urls = ["http://influxdb:8181"]
  token = "${INFLUX_TOKEN}"
  organization = ""
  bucket = "telegraf"
```
