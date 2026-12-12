---
name:
  en: Bitwarden
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - freemium
  - saas
  - self-hosted
icon: si:bitwarden
summary:
  ja: オープンソースのパスワードマネージャ。クラウド版とセルフホスト版があり、ブラウザ拡張・モバイル・CLIで使える。
  en: Open source password manager.
useCases:
  - オープンソースのパスワードマネージャを無料から使いたいとき
  - 家族やチームでパスワードを共有したいとき
  - パスワード保管庫をセルフホストで運用したいとき
links:
  website: https://bitwarden.com/
  repo: https://github.com/bitwarden/clients
  docs: https://bitwarden.com/help/
sources:
  github: bitwarden/clients
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
  - web
relations:
  alternatives:
    - keepassxc
security:
  caution: false
---

### CLI (bw)

ログインとアンロック

```sh
bw login
export BW_SESSION=$(bw unlock --raw)
```

アイテム検索 / パスワード取得

```sh
bw list items --search github
bw get password github.com
```

パスワード生成

```sh
bw generate -ulns --length 24
```
