---
name:
  en: KeePassXC
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - gui
icon: si:keepassxc
summary:
  ja: ローカルの暗号化ファイル（KDBX）でパスワードを管理するオープンソースのパスワードマネージャ。クラウドに依存しない。
  en: Cross-platform, offline password manager.
useCases:
  - クラウドを使わずにパスワードを暗号化ファイルで管理したいとき
  - Windows・macOS・Linux で同じ KDBX ファイルを使いたいとき
  - ブラウザ連携付きの無料パスワードマネージャを使いたいとき
links:
  website: https://keepassxc.org/
  repo: https://github.com/keepassxreboot/keepassxc
sources:
  github: keepassxreboot/keepassxc
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
security:
  caution: false
---

### CLI (keepassxc-cli)

エントリ一覧

```sh
keepassxc-cli ls vault.kdbx
```

パスワードを表示

```sh
keepassxc-cli show -s vault.kdbx github
```

パスワード生成

```sh
keepassxc-cli generate -L 24 -lUns
```
