---
name:
  en: mitmproxy
category:
  main: security
  sub: traffic
tags:
  - oss
  - cli
summary:
  ja: HTTP/HTTPSを中継して閲覧・改変できる対話型プロキシ。CLI（mitmproxy）、Web UI（mitmweb）、スクリプト実行（mitmdump）がある。アプリの通信解析に便利。
  en: Interactive HTTPS proxy.
useCases:
  - スマホアプリの HTTPS 通信の中身を確認したいとき
  - Python スクリプトでリクエストやレスポンスを書き換えたいとき
  - 開発中の API クライアントが送る通信をデバッグしたいとき
links:
  website: https://mitmproxy.org/
  repo: https://github.com/mitmproxy/mitmproxy
  docs: https://docs.mitmproxy.org/stable/
sources:
  github: mitmproxy/mitmproxy
  pypi: mitmproxy
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - zap
  pairs:
    - wireshark
security:
  caution: true
---

### よく使うコマンド

ブラウザUIで起動（:8080 がプロキシ、:8081 がUI）

```sh
mitmweb
```

ポートを指定

```sh
mitmproxy -p 8888
```

フローを保存 / 再生

```sh
mitmdump -w flows.mitm
mitmproxy -r flows.mitm
```

アドオンスクリプトを読み込み

```sh
mitmdump -s addon.py
```

### 補足

端末にCA証明書を入れる（プロキシ経由でアクセス）

```text
http://mitm.it
```
