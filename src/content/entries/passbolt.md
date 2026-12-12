---
name:
  en: Passbolt
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - self-hosted
  - saas
  - gui
icon: si:passbolt
summary:
  ja: チームでの共有を前提にしたオープンソースのパスワードマネージャ。OpenPGP によるエンドツーエンド暗号化で、ユーザー・グループごとに共有権限を細かく設定でき、監査ログ・SSO・API を備える。ルクセンブルク発で、セルフホストの Community Edition（AGPL-3.0）と有料の Pro・Cloud 版がある。
  en: Open source password manager for teams.
useCases:
  - チームでパスワードを共有して権限を細かく管理したいとき
  - 共有パスワードへのアクセスを監査ログで追跡したいとき
  - 社内サーバーにセルフホストしてパスワード共有基盤を作りたいとき
links:
  website: https://www.passbolt.com/
  repo: https://github.com/passbolt/passbolt_api
  docs: https://www.passbolt.com/docs/
sources:
  github: passbolt/passbolt_api
platforms:
  - linux
  - web
  - ios
  - android
languages:
  - php
  - javascript
relations:
  depends:
    - docker
  alternatives:
    - bitwarden
    - vaultwarden
security:
  caution: false
---

### Docker Compose で起動（Community Edition）

compose ファイル内の APP_FULL_BASE_URL を自分の URL に合わせてから起動する（HTTPS 前提）

```sh
curl -LO https://download.passbolt.com/ce/docker/docker-compose-ce.yaml
docker compose -f docker-compose-ce.yaml up -d
```

### 最初の管理者を登録

表示された URL をブラウザで開いて拡張機能をセットアップする

```sh
docker compose -f docker-compose-ce.yaml exec passbolt su -m -c \
  "/usr/share/php/passbolt/bin/cake passbolt register_user -u admin@example.com -f Admin -l User -r admin" \
  -s /bin/sh www-data
```
