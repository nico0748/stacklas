---
name:
  en: Fluentd
aliases:
  - fluent-package
  - td-agent
  - fluent-gem
category:
  main: observability
  sub: logging
tags:
  - oss
  - server
  - cli
icon: si:fluentd
summary:
  ja: Ruby（一部 C）製のログ収集・ルーティング基盤。入力・パーサー・フィルター・出力を数百のプラグインで組み合わせ、タグでルーティングする「統一ロギングレイヤー」。Treasure Data 発祥で CNCF Graduated。配布パッケージは td-agent から fluent-package に改称（v6 LTS は 2027 年 12 月までサポート）。軽量な Fluent Bit をノード側、Fluentd を集約側に置く構成が定番。Apache-2.0。
  en: Unified logging layer — open source data collector.
links:
  website: https://www.fluentd.org/
  repo: https://github.com/fluent/fluentd
  docs: https://docs.fluentd.org/
sources:
  github: fluent/fluentd
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
  - c
relations:
  pairs:
    - fluent-bit
    - elastic-stack
---

### fluent.conf

ファイルを tail してパースし、ホスト名を付けて Elasticsearch に送る

```text
<source>
  @type tail
  path /var/log/nginx/access.log
  pos_file /var/log/fluent/nginx-access.pos
  tag nginx.access
  <parse>
    @type nginx
  </parse>
</source>

<filter nginx.**>
  @type record_transformer
  <record>
    hostname "#{Socket.gethostname}"
  </record>
</filter>

<match nginx.**>
  @type elasticsearch
  host elasticsearch
  port 9200
  logstash_format true
</match>
```

### 実行・検証

```sh
fluentd -c fluent.conf --dry-run          # 設定の検証のみ
fluentd -c fluent.conf -v
fluent-gem install fluent-plugin-s3       # プラグインの追加
echo '{"msg":"hello"}' | fluent-cat debug.test   # in_forward（:24224）へテスト送信
```

### fluent-package（パッケージ版）

設定は `/etc/fluent/fluentd.conf`、サービス名は `fluentd`

```sh
sudo fluent-gem install fluent-plugin-elasticsearch
sudo systemctl restart fluentd
sudo journalctl -u fluentd -f
```
