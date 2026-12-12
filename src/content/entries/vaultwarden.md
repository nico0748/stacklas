---
name:
  en: Vaultwarden
aliases:
  - bitwarden_rs
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - self-hosted
  - server
icon: si:vaultwarden
summary:
  ja: Rust で書かれた Bitwarden 互換の非公式サーバー実装（旧 bitwarden_rs）。公式サーバーより軽量で SQLite でも動き、Bitwarden の公式クライアント（ブラウザ拡張・アプリ・CLI）からそのまま使える。組織・共有・2FA・Send・緊急アクセスなどに対応し、自宅サーバーや小規模組織のセルフホストで人気。Bitwarden 社とは無関係。AGPL-3.0。
  en: Unofficial Bitwarden compatible server written in Rust, formerly known as bitwarden_rs.
useCases:
  - 自宅サーバーで軽量な Bitwarden 互換サーバーを動かしたいとき
  - Bitwarden の公式アプリを使いつつ保管庫を自前で持ちたいとき
  - 少ないメモリの VPS や Raspberry Pi でパスワード管理を運用したいとき
links:
  repo: https://github.com/dani-garcia/vaultwarden
  docs: https://github.com/dani-garcia/vaultwarden/wiki
sources:
  github: dani-garcia/vaultwarden
platforms:
  - linux
  - web
languages:
  - rust
relations:
  depends:
    - docker
  alternatives:
    - bitwarden
  pairs:
    - bitwarden-cli
security:
  caution: false
---

### Docker で起動

Web Vault は HTTPS が必須（WebCrypto のため）。リバースプロキシで TLS を終端する

```sh
docker run -d --name vaultwarden -v /vw-data/:/data/ \
  -e SIGNUPS_ALLOWED=false -e ADMIN_TOKEN='<argon2 ハッシュ>' \
  --restart unless-stopped -p 80:80 vaultwarden/server:latest
```

管理画面（/admin）用トークンの Argon2 ハッシュを作る

```sh
docker exec -it vaultwarden /vaultwarden hash
```

### Bitwarden CLI から接続

```sh
bw config server https://vault.example.com
bw login
```
