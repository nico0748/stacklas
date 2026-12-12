---
name:
  en: 1Password CLI
aliases:
  - op
category:
  main: security
  sub: secret-injection
tags:
  - cli
  - paid
icon: si:1password
summary:
  ja: 1Password の公式 CLI（op）。op:// 参照で .env や設定ファイルにシークレットを書かずに済み、op run・op inject で実行時に注入できる。デスクトップアプリ連携で生体認証によるサインイン、サービスアカウントで CI 利用が可能。1Password の契約が必要なプロプライエタリ製品。
  en: Bring 1Password to your terminal.
useCases:
  - .env に平文のシークレットを書かずに op run で注入したいとき
  - 1Password に保管した値を設定ファイルのテンプレートへ埋め込みたいとき
  - CI からサービスアカウントで 1Password のシークレットを取得したいとき
links:
  website: https://developer.1password.com/docs/cli/
  docs: https://developer.1password.com/docs/cli/reference/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - 1password
security:
  caution: false
---

### サインインと読み出し

```sh
op signin
op read "op://Private/GitHub/password"
op item get "GitHub" --fields username,password
```

### .env の参照を解決して実行

.env には参照だけを書く（例: `DB_PASSWORD=op://Dev/db/password`）

```sh
op run --env-file=.env -- npm start
```

### テンプレートに注入

```sh
op inject -i config.tpl.yml -o config.yml
```

### CI 用サービスアカウント

```sh
export OP_SERVICE_ACCOUNT_TOKEN=ops_xxxx
op read "op://CI/deploy-key/credential"
```
