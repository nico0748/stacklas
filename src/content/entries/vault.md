---
name:
  en: HashiCorp Vault
aliases:
  - vault
category:
  main: security
  sub: secret-vault
tags:
  - server
  - self-hosted
  - freemium
icon: devicon:vault/vault-original.svg
summary:
  ja: シークレット（APIキー・DB認証情報・証明書）を一元管理するツール。動的シークレットやアクセスポリシー、監査ログを備える。BSLライセンス。
  en: Secrets management and data protection.
links:
  website: https://www.hashicorp.com/products/vault
  repo: https://github.com/hashicorp/vault
  docs: https://developer.hashicorp.com/vault/docs
sources:
  github: hashicorp/vault
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - hcl
relations:
  pairs:
    - terraform
    - kubernetes
security:
  caution: false
---

### よく使うコマンド

開発サーバー（インメモリ・本番禁止）

```sh
vault server -dev
```

KV にシークレットを保存 / 読み出し

```sh
vault kv put secret/myapp api_key=xxxx
vault kv get -field=api_key secret/myapp
```

ステータス

```sh
vault status
```
