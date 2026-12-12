---
name:
  en: Bitwarden CLI
aliases:
  - bw
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - cli
  - freemium
icon: si:bitwarden
summary:
  ja: Bitwarden パスワードマネージャの公式 CLI（bw）。保管庫のアイテム検索・取得・作成、パスワード生成、ローカル REST API（bw serve）を提供し、スクリプトから認証情報を取り出せる。セルフホストのサーバーにも接続可能。GPL-3.0。
  en: Command-line interface to access and manage a Bitwarden vault.
useCases:
  - スクリプトから Bitwarden の保管庫の認証情報を取り出したいとき
  - ターミナルでパスワードを生成・検索したいとき
  - セルフホストの Bitwarden サーバーを CLI から操作したいとき
links:
  website: https://bitwarden.com/
  repo: https://github.com/bitwarden/clients
  docs: https://bitwarden.com/help/cli/
license: GPL-3.0
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - bitwarden
security:
  caution: false
---

### インストールとログイン

```sh
npm install -g @bitwarden/cli
bw config server https://vault.example.com   # セルフホストの場合
bw login
export BW_SESSION=$(bw unlock --raw)
```

### アイテムの取得

```sh
bw sync
bw list items --search github
bw get password github.com
bw get item <ITEM_ID> | jq '.login.username'
```

### パスワード生成とロック

```sh
bw generate -ulns --length 24
bw lock
```
