---
name:
  en: CyberArk Conjur
aliases:
  - Conjur
  - Idira Secrets Manager
  - CyberArk Secrets Manager
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - server
  - self-hosted
  - paid
  - cli
summary:
  ja: CyberArk のマシン向けシークレット管理・アプリケーション ID 基盤。YAML のポリシーでホスト・ユーザー・権限を定義し、Kubernetes・CI/CD・クラウドのワークロード認証（JWT・IAM など）と組み合わせてシークレットを配布する。2026年に Palo Alto Networks が CyberArk を買収し、商用版は Idira Secrets Manager（SaaS／Self-Hosted）に改称された。オープンソース版の Conjur（LGPL-3.0）は更新が鈍っている。
  en: Secrets management and application identity for modern infrastructure.
useCases:
  - YAML のポリシーでワークロードごとのシークレット権限を定義したいとき
  - Kubernetes や CI/CD のワークロードを認証してシークレットを配りたいとき
  - CyberArk 製品を使う企業でマシン向けのシークレット管理を揃えたいとき
links:
  website: https://www.conjur.org/
  repo: https://github.com/cyberark/conjur
  docs: https://docs.conjur.org/
sources:
  github: cyberark/conjur
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
  - go
  - yaml
relations:
  alternatives:
    - vault
    - openbao
security:
  caution: false
---

### ポリシー（myapp.yml）

変数とホストを作り、ホストに読み取りを許可する

```yaml
- !policy
  id: myapp
  body:
    - !variable db/password
    - !host app-server
    - !permit
      role: !host app-server
      privileges: [read, execute]
      resource: !variable db/password
```

### CLI

```sh
conjur init -u https://conjur.example.com -a myorg
conjur login -i admin
conjur policy load -b root -f myapp.yml
conjur variable set -i myapp/db/password -v 's3cr3t'
conjur variable get -i myapp/db/password
```
