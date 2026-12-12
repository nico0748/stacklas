---
name:
  en: Keeper
aliases:
  - Keeper Password Manager
  - Keeper Secrets Manager
  - ksm
  - Keeper Commander
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - paid
  - gui
  - cli
icon: si:keeper
summary:
  ja: ゼロナレッジ暗号を採用した商用のパスワードマネージャ。個人・企業向けの保管庫に加え、開発者・インフラ向けの Keeper Secrets Manager（ksm CLI・SDK・CI 連携・クラウドのシークレットストアへの同期）や特権アクセス管理の KeeperPAM を提供する。保管庫をスクリプトから操作する Keeper Commander（MIT）もある。
  en: Zero-knowledge password and secrets management.
useCases:
  - 社員のパスワード管理と開発用のシークレット管理を同じベンダーで揃えたいとき
  - 特権アクセス管理まで含めた商用製品を検討したいとき
  - ゼロナレッジ暗号の商用パスワードマネージャを導入したいとき
links:
  website: https://www.keepersecurity.com/
  repo: https://github.com/Keeper-Security/secrets-manager
  docs: https://docs.keeper.io/
license: Proprietary
platforms:
  - windows
  - macos
  - linux
  - ios
  - android
  - web
languages:
  - python
relations:
  alternatives:
    - 1password
    - bitwarden
security:
  caution: false
---

### Keeper Secrets Manager CLI

アプリケーションのワンタイムトークンでプロファイルを作る

```sh
pip3 install keeper-secrets-manager-cli
ksm profile init --token XX:XXXXXXXX
ksm secret list
ksm secret get -u <RECORD_UID>
```

### 参照を解決してコマンドを実行

```sh
export DB_PASSWORD="keeper://<RECORD_UID>/field/password"
ksm exec -- npm start
```

### Keeper Commander

```sh
pip3 install keepercommander
keeper shell
```
