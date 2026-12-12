---
name:
  en: Netdata
aliases:
  - netdata-agent
  - Netdata Cloud
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
  - freemium
icon: si:netdata
summary:
  ja: ホスト・コンテナ・アプリのメトリクスを 1 秒粒度で自動収集し、ダッシュボード・アラート・機械学習による異常検知をすぐに使える監視エージェント。設定なしで多数のコレクタが動き、Prometheus 形式でのエクスポートもできる。Agent は GPLv3+ だが、v2 以降の Web ダッシュボードは独自ライセンス（NCUL1）で、複数ノードの一元管理は Netdata Cloud（有料プランあり）。
  en: Real-time, per-second infrastructure monitoring and troubleshooting with zero configuration.
useCases:
  - 設定なしで1台のサーバーのメトリクスを1秒単位で見たいとき
  - 機械学習による異常検知でいつもと違う挙動を見つけたいとき
  - 障害調査でリアルタイムに細かい粒度のグラフを確認したいとき
links:
  website: https://www.netdata.cloud/
  repo: https://github.com/netdata/netdata
  docs: https://learn.netdata.cloud/
sources:
  github: netdata/netdata
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - c
  - go
  - rust
relations:
  alternatives:
    - zabbix
  pairs:
    - prometheus
    - grafana
---

### インストール

公式の kickstart スクリプト（ダッシュボードは http://localhost:19999）

```sh
wget -O /tmp/netdata-kickstart.sh https://get.netdata.cloud/kickstart.sh && sh /tmp/netdata-kickstart.sh
```

Docker（ホストのメトリクスを読むためにホストの /proc などをマウントする）

```sh
docker run -d --name netdata --pid=host --network=host \
  -v netdataconfig:/etc/netdata -v netdatalib:/var/lib/netdata -v netdatacache:/var/cache/netdata \
  -v /proc:/host/proc:ro -v /sys:/host/sys:ro -v /etc/os-release:/host/etc/os-release:ro \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  --cap-add SYS_PTRACE --security-opt apparmor=unconfined \
  netdata/netdata
```

### 設定の編集

コレクタやアラートの設定は `edit-config` でコピーしてから編集する

```sh
cd /etc/netdata
sudo ./edit-config netdata.conf
sudo ./edit-config go.d/nginx.conf
sudo systemctl restart netdata
```

### API

```sh
# 直近 60 秒の CPU 使用率
curl 'http://localhost:19999/api/v1/data?chart=system.cpu&after=-60&format=json'
# Prometheus からスクレイプできる形式で全メトリクスを出力
curl 'http://localhost:19999/api/v1/allmetrics?format=prometheus'
```
