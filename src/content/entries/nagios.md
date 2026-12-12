---
name:
  en: Nagios
aliases:
  - Nagios Core
  - nagios4
  - Nagios XI
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: 1999 年（当初は NetSaint の名前）から続く老舗のサーバー・ネットワーク監視ツール。プラグイン（check_*）を定期実行し、終了コードで OK／WARNING／CRITICAL を判定する仕組みは Icinga・Checkmk など多くの監視ツールに引き継がれている。Nagios Core は GPLv2、商用版に Nagios XI がある。
  en: Open source system and network monitoring application.
useCases:
  - プラグインの終了コードで判定する昔ながらの監視を組みたいとき
  - 既存の Nagios 環境を保守・拡張する必要があるとき
  - シェルスクリプトで書いた独自チェックを監視に組み込みたいとき
links:
  website: https://www.nagios.org/
  repo: https://github.com/NagiosEnterprises/nagioscore
  docs: https://www.nagios.org/documentation/
sources:
  github: NagiosEnterprises/nagioscore
platforms:
  - linux
  - web
languages:
  - c
relations:
  alternatives:
    - zabbix
---

### インストール（Debian / Ubuntu）

パッケージ版は `nagios4`。Web UI は http://<host>/nagios4/

```sh
sudo apt install nagios4 monitoring-plugins
```

### ホスト・サービスの定義

`/etc/nagios4/conf.d/web01.cfg`

```text
define host {
    use         linux-server
    host_name   web01
    address     192.0.2.10
}

define service {
    use                  generic-service
    host_name            web01
    service_description  HTTP
    check_command        check_http
}
```

設定を検証してから反映する

```sh
sudo nagios4 -v /etc/nagios4/nagios.cfg
sudo systemctl reload nagios4
```

### プラグインを手動実行

終了コード 0=OK / 1=WARNING / 2=CRITICAL / 3=UNKNOWN

```sh
/usr/lib/nagios/plugins/check_ping -H 192.0.2.10 -w 100,20% -c 500,60%
/usr/lib/nagios/plugins/check_disk -w 20% -c 10% -p /
echo $?
```
