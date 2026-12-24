---
name:
  en: Nmap
category:
  main: security
  sub: recon
tags:
  - oss
  - cli
summary:
  ja: ネットワーク探索・ポートスキャンの定番ツール。ホスト発見、ポート/サービス/OSの識別、NSEスクリプトによる追加調査ができる。
  en: Network discovery and security auditing tool.
useCases:
  - 社内ネットワークで稼働中のホストと開いているポートを洗い出したいとき
  - 許可を得たサーバーのサービスや OS のバージョンを特定したいとき
  - NSE スクリプトで既知の設定不備を追加で確認したいとき
links:
  website: https://nmap.org/
  repo: https://github.com/nmap/nmap
  docs: https://nmap.org/book/man.html
sources:
  github: nmap/nmap
  tagPattern: '^v(\d+\.\d+)$'
license: NPSL
platforms:
  - linux
  - macos
  - windows
languages:
  - c
  - cpp
  - lua
relations:
  pairs:
    - httpx-pd
    - nuclei
security:
  caution: true
---

### スキャンの基本

ホスト発見のみ（ポートスキャンなし）

```sh
nmap -sn 192.168.1.0/24
```

上位1000ポート + サービス/バージョン検出

```sh
nmap -sV 192.168.1.10
```

全ポート（TCP）を高速に

```sh
nmap -p- --min-rate 1000 192.168.1.10
```

デフォルトスクリプト + バージョン + OS 推定

```sh
sudo nmap -sC -sV -O 192.168.1.10
```

UDP 上位100ポート

```sh
sudo nmap -sU --top-ports 100 192.168.1.10
```

### 出力

全形式で保存（.nmap/.gnmap/.xml）

```sh
nmap -sV -oA scan 192.168.1.10
```
