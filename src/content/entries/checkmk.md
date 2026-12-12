---
name:
  en: Checkmk
aliases:
  - check_mk
  - Checkmk Community
  - Checkmk Raw
  - cmk
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - server
  - paid
icon: si:checkmk
summary:
  ja: Nagios 互換のチェック基盤から発展したドイツ製の統合監視ソフト。エージェントや SNMP からサービスを自動検出（ディスカバリ）し、設定は Web UI で完結する。2026 年にエディション名が変わり、無償の OSS 版 Raw は「Checkmk Community」（GPLv2）、有償版は Pro／Ultimate／Cloud になった。
  en: Comprehensive IT monitoring for servers, networks, cloud, containers and applications.
useCases:
  - 多数のサーバーやネットワーク機器の監視項目を自動検出で登録したいとき
  - 設定ファイルを書かずに Web UI だけで監視設定を完結させたいとき
  - Nagios 互換のプラグイン資産を活かしつつ管理を楽にしたいとき
links:
  website: https://checkmk.com/
  repo: https://github.com/Checkmk/checkmk
  docs: https://docs.checkmk.com/latest/en/
sources:
  github: Checkmk/checkmk
platforms:
  - linux
  - web
languages:
  - python
  - cpp
relations:
  alternatives:
    - nagios
    - zabbix
---

### Docker で起動

サイト名は `cmk`。http://localhost:8080/cmk/check_mk/ に `cmkadmin` でログイン

```sh
docker container run -dit --name monitoring \
  -e CMK_PASSWORD='mypassword' \
  -v monitoring:/omd/sites \
  --tmpfs /opt/omd/sites/cmk/tmp:uid=1000,gid=1000 \
  -p 8080:5000 -p 8000:8000 --restart always \
  checkmk/check-mk-community:2.5.0-latest
```

### サイト管理（パッケージ版）

```sh
sudo omd create mysite
sudo omd start mysite
sudo su - mysite
```

### サイトユーザーでのコマンド

```sh
cmk -II web01   # サービスを再検出
cmk -nv web01   # 送信せずにチェックを試し実行
cmk -O          # 変更を反映（コアの設定を再生成してリロード）
```

監視対象ホストのエージェントをサーバーに登録（TLS 通信）

```sh
sudo cmk-agent-ctl register --hostname web01 --server cmk.example.com --site mysite --user cmkadmin
```
