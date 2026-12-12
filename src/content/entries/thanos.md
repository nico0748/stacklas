---
name:
  en: Thanos
aliases:
  - thanos-io
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
  - cli
icon: si:thanos
summary:
  ja: Prometheus に長期保存・複数クラスタ横断のグローバルクエリ・高可用性を後付けするコンポーネント群。サイドカーが TSDB ブロックを S3／GCS などのオブジェクトストレージへ送り、Querier が複数の Prometheus とストレージをまとめて PromQL で検索する。CNCF Incubating、Apache-2.0。
  en: Highly available Prometheus setup with long term storage capabilities.
useCases:
  - 既存の Prometheus にオブジェクトストレージへの長期保存を後付けしたいとき
  - 複数クラスタの Prometheus を1つのクエリでまとめて見たいとき
  - Prometheus を冗長構成にして高可用性を確保したいとき
links:
  website: https://thanos.io/
  repo: https://github.com/thanos-io/thanos
  docs: https://thanos.io/tip/thanos/getting-started.md/
sources:
  github: thanos-io/thanos
platforms:
  - linux
  - macos
languages:
  - go
relations:
  depends:
    - prometheus
  alternatives:
    - grafana-mimir
  pairs:
    - grafana
    - kubernetes
---

### サイドカー

Prometheus と同じホスト／Pod で起動し、2 時間ごとのブロックをオブジェクトストレージへアップロードする（Prometheus 側は `--storage.tsdb.min-block-duration=2h --storage.tsdb.max-block-duration=2h` にする）

```sh
thanos sidecar \
  --tsdb.path /prometheus \
  --prometheus.url http://localhost:9090 \
  --objstore.config-file bucket.yml
```

`bucket.yml`（S3 の例）

```yaml
type: S3
config:
  bucket: thanos-metrics
  endpoint: s3.ap-northeast-1.amazonaws.com
```

### Querier（グローバルビュー）

複数のサイドカー・Store Gateway を束ねて Prometheus 互換の API と UI を提供する

```sh
thanos query \
  --http-address 0.0.0.0:10902 \
  --endpoint prometheus-a-sidecar:10901 \
  --endpoint prometheus-b-sidecar:10901 \
  --endpoint thanos-store:10901
```

### Store Gateway と Compactor

オブジェクトストレージ上の過去データを検索可能にし、圧縮・ダウンサンプリングする

```sh
thanos store   --data-dir /var/thanos/store   --objstore.config-file bucket.yml
thanos compact --data-dir /var/thanos/compact --objstore.config-file bucket.yml --wait
```
