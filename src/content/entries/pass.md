---
name:
  en: pass
aliases:
  - password-store
  - Simple Password Store
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - cli
icon: si:gnuprivacyguard
summary:
  ja: 「標準的な Unix のパスワードマネージャ」。パスワードを1件ずつ GPG で暗号化したファイルとして ~/.password-store に保存し、ディレクトリ構成で整理、Git で履歴管理・同期する。シェルスクリプト製でシンプルなため、拡張・ブラウザ連携・モバイルアプリ・互換実装（gopass など）が多い。GPL-2.0。アイコンは暗号化に使う GnuPG のロゴ。
  en: The standard unix password manager.
useCases:
  - シンプルな CLI でパスワードを GPG 暗号化して管理したいとき
  - パスワードの変更履歴を Git で管理・同期したいとき
  - シェルスクリプトからパスワードを取り出したいとき
links:
  website: https://www.passwordstore.org/
  repo: https://github.com/zx2c4/password-store
sources:
  github: zx2c4/password-store
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
languages:
  - shell
relations:
  pairs:
    - git
security:
  caution: false
---

### 初期化と Git 管理

```sh
pass init "you@example.com"
pass git init
```

### 追加・生成・取り出し

```sh
pass insert web/github.com
pass generate web/example.com 20
pass show web/github.com
pass -c web/github.com
pass git push
```
