---
name:
  en: CAPE Sandbox
aliases:
  - CAPEv2
  - Cuckoo
category:
  main: security
  sub: malware-re
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: マルウェアを隔離した仮想マシンで実行し、挙動・設定情報・ペイロードを抽出する動的解析サンドボックス。Cuckoo Sandboxの後継的存在。
  en: Malware configuration and payload extraction sandbox.
useCases:
  - 検体のマルウェアを隔離した VM で動かして挙動を記録したいとき
  - マルウェアの設定情報やペイロードを自動で抽出したいとき
  - 自社で動的解析用のサンドボックスを構築したいとき
links:
  repo: https://github.com/kevoreilly/CAPEv2
  docs: https://capev2.readthedocs.io/
sources:
  github: kevoreilly/CAPEv2
  versionFrom: none
platforms:
  - linux
languages:
  - python
relations:
  pairs:
    - yara
    - volatility
security:
  caution: true
---
