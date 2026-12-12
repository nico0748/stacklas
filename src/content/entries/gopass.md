---
name:
  en: gopass
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - cli
summary:
  ja: pass 互換のチーム向けパスワードマネージャ CLI。GPG（または age）で暗号化したシークレットを Git で同期し、複数ストアのマウント、受信者（メンバー）管理、OTP、テンプレート、ブラウザ連携を備える。Go 製で MIT。
  en: The slightly more awesome standard unix password manager for teams.
useCases:
  - GPG で暗号化したパスワードを Git でチームと共有したいとき
  - pass の運用を引き継ぎつつメンバー管理や複数ストアを使いたいとき
  - ターミナルからパスワードや OTP を取り出したいとき
links:
  website: https://www.gopass.pw/
  repo: https://github.com/gopasspw/gopass
  docs: https://github.com/gopasspw/gopass/tree/master/docs
sources:
  github: gopasspw/gopass
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - pass
  pairs:
    - git
security:
  caution: false
---

### セットアップと基本操作

```sh
gopass setup
gopass insert web/github.com
gopass generate web/example.com 24
gopass show -c web/github.com
gopass sync
```

### チームのストアを使う

```sh
gopass clone git@github.com:example/team-secrets.git team
gopass recipients add --store team colleague@example.com
gopass show team/db/password
```
