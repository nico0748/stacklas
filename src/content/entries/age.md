---
name:
  en: age
aliases:
  - age-keygen
  - rage
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - cli
  - library
summary:
  ja: Filippo Valsorda らによるシンプルで現代的なファイル暗号化ツール・形式・Go ライブラリ。短い公開鍵（age1...）や SSH 鍵、パスフレーズで暗号化でき、設定項目を持たない。SOPS・fnox・chezmoi などで鍵の方式として広く使われる。v1.3 からポスト量子鍵（age1pq...）を標準でサポートし、v1.4 では従来の X25519 鍵の使用に警告を出す。BSD-3-Clause（Rust 実装の rage もある）。
  en: A simple, modern and secure file encryption tool, format, and Go library.
useCases:
  - ファイルを公開鍵やパスフレーズで手軽に暗号化したいとき
  - GPG の複雑な鍵管理を避けてシンプルに暗号化したいとき
  - SOPS や chezmoi で使う暗号鍵の方式を選びたいとき
links:
  website: https://age-encryption.org/
  repo: https://github.com/FiloSottile/age
sources:
  github: FiloSottile/age
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  pairs:
    - sops
    - fnox
security:
  caution: false
---

### 鍵の生成と暗号化・復号

```sh
age-keygen -o key.txt
age -r age1pq1... -o secrets.env.age secrets.env
age -d -i key.txt secrets.env.age > secrets.env
```

### 複数の受信者・SSH 鍵・パスフレーズ

```sh
age -R recipients.txt -o backup.tar.gz.age backup.tar.gz
age -R ~/.ssh/id_ed25519.pub example.jpg > example.jpg.age
age -d -i ~/.ssh/id_ed25519 example.jpg.age > example.jpg
age -p secrets.txt > secrets.txt.age
```
