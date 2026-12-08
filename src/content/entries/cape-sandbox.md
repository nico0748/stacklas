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
