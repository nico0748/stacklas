---
name:
  en: Icinga
aliases:
  - icinga2
  - Icinga 2
  - Icinga Web
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
  - cli
icon: si:icinga
summary:
  ja: Nagios からフォークして生まれた監視ツール。独自の設定 DSL・apply ルールによる一括割り当て・マスター／サテライト／エージェントの分散監視・REST API を備え、Nagios 互換プラグインをそのまま使える。Web UI は Icinga Web、状態保存は Icinga DB。GPLv2。
  en: Monitoring system with a powerful configuration language, distributed setup and REST API.
useCases:
  - Nagios のプラグインを使いながら設定を apply ルールで一括管理したいとき
  - 拠点ごとにサテライトを置いて分散監視したいとき
  - REST API から監視対象を自動登録したいとき
links:
  website: https://icinga.com/
  repo: https://github.com/Icinga/icinga2
  docs: https://icinga.com/docs/icinga-2/latest/
sources:
  github: Icinga/icinga2
platforms:
  - linux
  - windows
  - web
languages:
  - cpp
relations:
  alternatives:
    - nagios
    - checkmk
    - zabbix
---

### オブジェクト定義

`/etc/icinga2/conf.d/hosts.conf`。`apply` ルールで条件に合うホストへサービスを一括適用する

```text
object Host "web01" {
  import "generic-host"
  address = "192.0.2.10"
  vars.os = "Linux"
}

apply Service "ssh" {
  import "generic-service"
  check_command = "ssh"
  assign where host.vars.os == "Linux"
}
```

### 検証と反映

```sh
sudo icinga2 daemon -C          # 設定の文法チェック
sudo systemctl reload icinga2
sudo icinga2 feature list
sudo icinga2 feature enable icingadb
```

### 分散構成・API

```sh
sudo icinga2 node wizard        # マスター／サテライト／エージェントの対話セットアップ
sudo icinga2 api setup          # REST API（:5665）を有効化
curl -k -s -u root:<password> 'https://localhost:5665/v1/objects/hosts?attrs=name&attrs=state'
```
