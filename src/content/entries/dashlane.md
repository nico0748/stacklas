---
name:
  en: Dashlane
aliases:
  - dcli
  - Dashlane CLI
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - paid
  - gui
  - cli
icon: si:dashlane
summary:
  ja: パスキー・パスワード・決済情報を管理する商用のパスワードマネージャ。ブラウザ拡張中心の使い勝手と、SSO・SCIM・ダークウェブ監視などの企業向け機能が特徴。無料プランは 2025年9月に終了した。開発者向けに、dl:// 参照でシークレットを読み出し・注入できる Dashlane CLI（dcli、Apache-2.0）がある。
  en: Password manager and credential security platform.
useCases:
  - ブラウザでの自動入力を中心に使いやすいパスワードマネージャを選びたいとき
  - SSO や SCIM で社員のパスワード管理を統制したいとき
  - 漏えいしたアカウントをダークウェブ監視で把握したいとき
links:
  website: https://www.dashlane.com/
  repo: https://github.com/Dashlane/dashlane-cli
  docs: https://cli.dashlane.com/
license: Proprietary
platforms:
  - windows
  - macos
  - linux
  - ios
  - android
  - web
languages:
  - typescript
relations:
  alternatives:
    - 1password
    - lastpass
security:
  caution: false
---

### Dashlane CLI のインストールと同期

```sh
brew install dashlane/tap/dashlane-cli
dcli sync
```

### 保管庫から取り出す

```sh
dcli p mywebsite
dcli password -f otp mywebsite
dcli read dl://<secret_identifier>/password
```

### 参照を解決してコマンドを実行

dl:// で始まる環境変数を実行時に置き換える

```sh
export GITLAB_TOKEN='dl://mygitlabtoken/password'
dcli exec -- node app.js
```
