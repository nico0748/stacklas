---
name:
  en: Burp Suite
aliases:
  - Burp
category:
  main: security
  sub: web-assessment
tags:
  - gui
  - paid
  - freemium
icon: devicon:burpsuite/burpsuite-original.svg
summary:
  ja: PortSwigger製のWebアプリ診断ツール。プロキシでリクエストを捕まえ、Repeater・Intruderなどで手動診断する。無料のCommunity版と有料のProfessional版がある。
  en: Web application security testing toolkit.
links:
  website: https://portswigger.net/burp
  docs: https://portswigger.net/burp/documentation
license: Proprietary
platforms:
  - linux
  - macos
  - windows
languages:
  - java
relations:
  alternatives:
    - zap
    - mitmproxy
  pairs:
    - sqlmap
    - ffuf
security:
  caution: true
---

### ショートカット（主要ツール）

Repeater / Intruder へ送る

```text
Ctrl+R / Ctrl+I（macOS は Cmd）
```

リクエスト送信（Repeater）

```text
Ctrl+Space
```

### 学習

公式の無料演習環境

```text
https://portswigger.net/web-security
```
