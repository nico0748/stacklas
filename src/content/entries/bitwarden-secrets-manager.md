---
name:
  en: Bitwarden Secrets Manager
aliases:
  - bws
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - freemium
  - self-hosted
  - cli
icon: si:bitwarden
summary:
  ja: Bitwarden の開発者・インフラ向けシークレット管理サービス。マシンアカウントのアクセストークンで認証し、bws CLI や SDK、CI 連携からシークレットを取得・注入する。パスワードマネージャとは別製品で、無料プランあり。bws は Bitwarden SDK License（OSI 準拠ではない）。
  en: Secrets management for developers and DevOps teams.
useCases:
  - CI やサーバーからマシンアカウントでシークレットを取得したいとき
  - Bitwarden を使っている組織で開発用のシークレット管理も揃えたいとき
  - 無料プランから開発者向けシークレット管理を試したいとき
links:
  website: https://bitwarden.com/products/secrets-manager/
  repo: https://github.com/bitwarden/sdk-sm
  docs: https://bitwarden.com/help/secrets-manager-cli/
sources:
  github: bitwarden/sdk-sm
  crates: bws
  versionFrom: crates
license: Bitwarden SDK License
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - rust
relations:
  pairs:
    - bitwarden
  alternatives:
    - doppler
security:
  caution: false
---

### インストールと認証

```sh
cargo install bws --locked
export BWS_ACCESS_TOKEN=0.xxxx...
```

### プロジェクトとシークレット

```sh
bws project list
bws secret list <PROJECT_ID>
bws secret get <SECRET_ID>
bws secret create API_KEY 's3cr3t' <PROJECT_ID>
```

### 環境変数として注入して実行

```sh
bws run -- npm start
```
