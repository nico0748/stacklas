---
name:
  en: ZAP
aliases:
  - OWASP ZAP
  - Zed Attack Proxy
category:
  main: security
  sub: web-assessment
tags:
  - oss
  - gui
  - cli
icon: si:zap
summary:
  ja: オープンソースのWebアプリ脆弱性診断ツール（旧OWASP ZAP、現在はCheckmarx支援）。プロキシ、スパイダー、自動スキャン、CIへの組み込みができる。
  en: Open source web app scanner.
useCases:
  - 無料で自社の Web アプリの脆弱性診断を始めたいとき
  - CI に Web アプリの自動スキャンを組み込みたいとき
  - スパイダーで自社サイトのページを洗い出して検査したいとき
links:
  website: https://www.zaproxy.org/
  repo: https://github.com/zaproxy/zaproxy
  docs: https://www.zaproxy.org/docs/
sources:
  github: zaproxy/zaproxy
platforms:
  - linux
  - macos
  - windows
languages:
  - java
security:
  caution: true
---

### Docker でベースラインスキャン

パッシブ中心の簡易スキャン

```sh
docker run -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t https://target.example
```
