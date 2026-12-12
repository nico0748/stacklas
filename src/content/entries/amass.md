---
name:
  en: OWASP Amass
aliases:
  - amass
category:
  main: security
  sub: recon
tags:
  - oss
  - cli
icon: si:owasp
summary:
  ja: OWASPのアタックサーフェス調査ツール。パッシブ・アクティブ両方の手法でサブドメインや関連資産を洗い出す。
  en: In-depth attack surface mapping and asset discovery.
useCases:
  - 診断を依頼されたドメインのサブドメインを網羅的に洗い出したいとき
  - 自社の外部公開資産を把握してアタックサーフェスを管理したいとき
  - パッシブとアクティブの手法を組み合わせて資産調査したいとき
links:
  repo: https://github.com/owasp-amass/amass
sources:
  github: owasp-amass/amass
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - subfinder
security:
  caution: true
---

### よく使うコマンド

パッシブ列挙

```sh
amass enum -passive -d example.com
```
