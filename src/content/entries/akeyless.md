---
name:
  en: Akeyless
aliases:
  - Akeyless Vault
  - Akeyless Secrets Management
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - freemium
  - cli
summary:
  ja: SaaS 型のシークレット管理・マシン ID 基盤。静的・動的シークレット、自動ローテーション、証明書・SSH 証明書、暗号鍵の管理を一つで扱い、独自の分散フラグメント暗号（DFC）でベンダーにも鍵を渡さない「ゼロナレッジ」をうたう。社内側にゲートウェイを置いてオンプレミスの資源にもつなげ、Kubernetes・CI/CD 連携や Vault 互換の API を備える。無料枠あり。
  en: SaaS secrets management and machine identity platform.
useCases:
  - シークレット管理の基盤を自前で運用せずに SaaS で済ませたいとき
  - 動的シークレットや証明書をまとめて一つのサービスで管理したいとき
  - SaaS を使いつつオンプレの資源へのアクセスも管理したいとき
links:
  website: https://www.akeyless.io/
  docs: https://docs.akeyless.io/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
relations:
  alternatives:
    - vault
    - conjur
security:
  caution: false
---

### 認証プロファイルを設定

```sh
akeyless configure --profile default --access-id 'p-xxxxxxxx' --access-key '<Access-Key>'
```

### 静的シークレットの作成と取得

```sh
akeyless create-secret --name /prod/db/password --value 's3cr3t'
akeyless get-secret-value --name /prod/db/password
```
