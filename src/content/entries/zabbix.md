---
name:
  en: Zabbix
aliases:
  - zabbix-agent2
  - zabbix_get
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: サーバー・ネットワーク機器・アプリを監視するエンタープライズ向け統合監視ソフト。エージェント／SNMP／IPMI などで収集し、テンプレートとトリガーで障害検知する。7.0 以降は AGPLv3（以前は GPLv2）。
  en: Enterprise-class open source distributed monitoring solution.
useCases:
  - サーバーとネットワーク機器を SNMP も含めて一元監視したいとき
  - テンプレートとトリガーで多数のホストの障害検知を揃えたいとき
  - オンプレ中心の企業システムで定番の統合監視を導入したいとき
links:
  website: https://www.zabbix.com/
  repo: https://github.com/zabbix/zabbix
  docs: https://www.zabbix.com/documentation/current/
sources:
  github: zabbix/zabbix
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - windows
  - web
languages:
  - c
  - go
  - php
relations:
  alternatives:
    - prometheus
  pairs:
    - grafana
---

### Docker Compose で起動

公式の zabbix-docker リポジトリ（MySQL 版は compose.yaml、PostgreSQL 版は compose_pgsql.yaml）。Web UI の初期ログインは Admin / zabbix

```sh
git clone https://github.com/zabbix/zabbix-docker
cd zabbix-docker
docker compose -f compose_pgsql.yaml up -d
```

### エージェント

`/etc/zabbix/zabbix_agent2.conf` の主要設定

```ini
Server=192.0.2.10
ServerActive=192.0.2.10
Hostname=web-01
```

サーバー側からアイテムを手動取得して疎通確認

```sh
zabbix_get -s 192.0.2.20 -k system.cpu.load[all,avg1]
zabbix_get -s 192.0.2.20 -k vfs.fs.size[/,pused]
```

### トリガー式の例

```text
last(/web-01/system.cpu.load[all,avg1])>5
avg(/web-01/vfs.fs.size[/,pused],10m)>90
nodata(/web-01/agent.ping,5m)=1
```
