---
name:
  en: Wireshark
category:
  main: security
  sub: traffic
tags:
  - oss
  - gui
icon: si:wireshark
summary:
  ja: 定番のGUIパケットアナライザ。キャプチャしたパケットをプロトコルごとに分解して表示し、フィルタやストリーム追跡で通信を解析する。CLI版はtshark。
  en: The world's most popular network protocol analyzer.
useCases:
  - キャプチャしたパケットをプロトコルごとに詳しく解析したいとき
  - 通信の不具合の原因を TCP ストリームを追って調べたいとき
  - ネットワークの学習でプロトコルの中身を目で見たいとき
links:
  website: https://www.wireshark.org/
  repo: https://github.com/wireshark/wireshark
  docs: https://www.wireshark.org/docs/
sources:
  github: wireshark/wireshark
  versionFrom: none
license: GPL-2.0
platforms:
  - linux
  - macos
  - windows
languages:
  - c
security:
  caution: true
---

### 表示フィルタ

HTTP リクエストのみ

```text
http.request
```

特定ホストとポート

```text
ip.addr == 192.168.1.10 && tcp.port == 443
```

DNS クエリ名で絞り込み

```text
dns.qry.name contains "example"
```

TLS の SNI

```text
tls.handshake.extensions_server_name
```

### tshark (CLI)

インターフェース一覧

```sh
tshark -D
```

pcap を読みフィルタして表示

```sh
tshark -r capture.pcap -Y "http.request" -T fields -e ip.src -e http.host -e http.request.uri
```
