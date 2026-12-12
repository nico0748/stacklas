---
name:
  en: masscan
category:
  main: security
  sub: recon
tags:
  - oss
  - cli
summary:
  ja: 非常に高速な非同期ポートスキャナ。広いアドレス範囲の特定ポートを短時間で調べられる。送信レートの設定に注意。
  en: Fast asynchronous TCP port scanner.
useCases:
  - 許可された広いアドレス範囲の特定ポートを短時間で調べたいとき
  - 自社のグローバル IP 全体で開いているポートを素早く把握したいとき
  - Nmap で詳しく調べる前に対象を高速に絞り込みたいとき
links:
  repo: https://github.com/robertdavidgraham/masscan
sources:
  github: robertdavidgraham/masscan
platforms:
  - linux
  - macos
  - windows
languages:
  - c
relations:
  alternatives:
    - nmap
security:
  caution: true
---

### よく使うコマンド

指定ポートをレート制限つきでスキャン

```sh
sudo masscan 10.0.0.0/24 -p80,443,8080 --rate 1000
```
