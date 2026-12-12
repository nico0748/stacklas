---
name:
  en: LastPass
aliases:
  - lpass
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - freemium
  - gui
  - cli
icon: si:lastpass
summary:
  ja: 長く広く使われてきた商用のパスワードマネージャ。ブラウザ拡張・モバイルアプリで自動入力し、共有フォルダや企業向けの管理機能を備える。2022年の侵害で暗号化された保管庫のバックアップが流出したため、マスターパスワードの変更と保存済み認証情報のローテーションが推奨された。無料プランは使える端末の種類が1つ（PC かモバイル）に限られる。CLI の lpass（GPL-2.0）がある。
  en: Password manager for individuals and businesses.
useCases:
  - 既に LastPass を使っている組織で保管庫を運用し続けるとき
  - 過去の侵害を受けて保存済み認証情報を見直す必要があるとき
  - 別のパスワードマネージャへの移行のためデータを書き出したいとき
links:
  website: https://www.lastpass.com/
  repo: https://github.com/lastpass/lastpass-cli
  docs: https://support.lastpass.com/
license: Proprietary
platforms:
  - windows
  - macos
  - linux
  - ios
  - android
  - web
languages:
  - c
relations:
  alternatives:
    - 1password
    - bitwarden
security:
  caution: false
---

### lpass（CLI）

```sh
brew install lastpass-cli
lpass login user@example.com
lpass ls
lpass show --password "Work/GitHub"
lpass show --field=api_key "Work/Service"
lpass logout
```
