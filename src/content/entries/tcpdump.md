---
name:
  en: tcpdump
category:
  main: security
  sub: traffic
tags:
  - oss
  - cli
summary:
  ja: コマンドラインのパケットキャプチャツール。サーバー上で手早く通信を記録し、pcapをWiresharkで解析する流れが定番。
  en: Command-line packet analyzer.
useCases:
  - GUI のないサーバー上で通信をキャプチャしたいとき
  - 特定ポートやホストの通信だけを手早く記録したいとき
  - pcap に保存して後で Wireshark で解析したいとき
links:
  website: https://www.tcpdump.org/
  repo: https://github.com/the-tcpdump-group/tcpdump
sources:
  github: the-tcpdump-group/tcpdump
  tagPattern: '^tcpdump-(\d+\.\d+\.\d+)$'
license: BSD-3-Clause
platforms:
  - linux
  - macos
languages:
  - c
relations:
  alternatives:
    - wireshark
security:
  caution: true
---

### よく使うコマンド

インターフェースを指定して名前解決なしで表示

```sh
sudo tcpdump -i eth0 -nn
```

ホストとポートで絞ってファイル保存

```sh
sudo tcpdump -i any -nn host 10.0.0.5 and port 443 -w out.pcap
```

保存したpcapを読む

```sh
tcpdump -nn -r out.pcap | head
```

パケット内容をASCII表示

```sh
sudo tcpdump -i eth0 -A port 80
```
