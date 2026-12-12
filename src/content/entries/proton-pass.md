---
name:
  en: Proton Pass
aliases:
  - pass-cli
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - freemium
  - gui
  - cli
summary:
  ja: Proton Mail・Proton VPN を手がけるスイスの Proton のパスワードマネージャ。エンドツーエンド暗号化で、メールアドレスを隠すエイリアス、パスキー、2FA コードの保存に対応し、Proton Pass CLI では pass:// 参照によるシークレットの注入もできる。クライアントアプリと CLI はオープンソース（GPL-3.0）。無料プランあり。
  en: End-to-end encrypted password manager by Proton.
useCases:
  - サービス登録時にメールアドレスをエイリアスで隠したいとき
  - Proton Mail を使っていてパスワード管理も同じアカウントで揃えたいとき
  - 2FA コードやパスキーもまとめて管理したいとき
links:
  website: https://proton.me/pass
  repo: https://github.com/protonpass/pass-cli
  docs: https://protonpass.github.io/pass-cli/
license: GPL-3.0 (clients)
platforms:
  - windows
  - macos
  - linux
  - ios
  - android
  - web
languages:
  - rust
  - typescript
relations:
  alternatives:
    - bitwarden
    - 1password
security:
  caution: false
---

### CLI のインストールとログイン

```sh
brew install protonpass/tap/pass-cli
pass-cli login
pass-cli item list "Personal Vault"
pass-cli item view "pass://Work/GitHub/password"
```

### 参照を解決してコマンドを実行

環境変数や .env に pass://保管庫/アイテム/フィールド を書いておく

```sh
export DB_PASSWORD="pass://Work/Database/password"
pass-cli run -- npm start
pass-cli run --env-file .env -- ./deploy.sh
```
