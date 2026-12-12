---
name:
  en: 1Password
category:
  main: security
  sub: secret-vault
tags:
  - paid
  - saas
  - gui
  - cli
icon: si:1password
summary:
  ja: 商用のパスワードマネージャ。チーム共有、パスキー、SSH鍵管理、開発者向けCLI（op）によるシークレット注入が充実。
  en: Commercial password manager with developer tooling.
useCases:
  - チームでパスワードやパスキーを安全に共有したいとき
  - SSH 鍵を保管庫で管理して生体認証で使いたいとき
  - 開発者向けの CLI と連携できる商用パスワードマネージャを選びたいとき
links:
  website: https://1password.com/
  docs: https://developer.1password.com/docs/cli/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
  - web
relations:
  alternatives:
    - bitwarden
    - keepassxc
security:
  caution: false
---

### CLI (op)

アイテムのフィールドを読む

```sh
op read "op://Private/GitHub/password"
```

.env の参照を解決してコマンド実行

```sh
op run --env-file=.env -- npm start
```

テンプレートにシークレットを注入

```sh
op inject -i config.tpl.yml -o config.yml
```
