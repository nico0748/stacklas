---
name:
  en: InfluxDB
aliases:
  - influxdb3
  - InfluxDB 3 Core
  - influxd
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
  - saas
  - cli
icon: devicon:influxdb/influxdb-original.svg
summary:
  ja: メトリクス・イベント・IoT センサーデータ向けの時系列データベース。現行の InfluxDB 3 は Rust 製で Apache Arrow／Parquet／DataFusion を基盤とし、SQL と InfluxQL で問い合わせる。OSS 版 InfluxDB 3 Core は MIT / Apache-2.0 のデュアルライセンスで、高可用構成や長期保存は商用の Enterprise／Cloud。1.x／2.x とは API が異なり、2.x の Flux は 3 では使えない。
  en: Scalable datastore for metrics, events, and real-time analytics.
links:
  website: https://www.influxdata.com/
  repo: https://github.com/influxdata/influxdb
  docs: https://docs.influxdata.com/influxdb3/core/
sources:
  github: influxdata/influxdb
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - sql
relations:
  alternatives:
    - prometheus
    - victoriametrics
  pairs:
    - grafana
---

### 起動（InfluxDB 3 Core）

HTTP API は :8181

```sh
docker run -d --name influxdb3 -p 8181:8181 -v influxdb3-data:/var/lib/influxdb3 \
  influxdb:3-core influxdb3 serve --node-id node0 --object-store file --data-dir /var/lib/influxdb3
```

### CLI

```sh
influxdb3 create token --admin              # 管理トークンを発行
export INFLUXDB3_AUTH_TOKEN=apiv3_xxxxxxxx
influxdb3 create database sensors
influxdb3 write --database sensors 'home,room=kitchen temp=22.5,hum=40.1'
influxdb3 query --database sensors "SELECT * FROM home WHERE time > now() - INTERVAL '1 hour'"
```

### HTTP API

行プロトコルで書き込み、SQL で読む

```sh
curl "http://localhost:8181/api/v3/write_lp?db=sensors&precision=auto" \
  -H "Authorization: Bearer $INFLUXDB3_AUTH_TOKEN" \
  --data-raw 'home,room=living temp=21.0'

curl -G "http://localhost:8181/api/v3/query_sql" \
  -H "Authorization: Bearer $INFLUXDB3_AUTH_TOKEN" \
  --data-urlencode "db=sensors" --data-urlencode "q=SELECT room, avg(temp) FROM home GROUP BY room"
```
