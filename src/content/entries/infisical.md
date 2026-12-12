---
name:
  en: Infisical
category:
  main: security
  sub: secret-vault
tags:
  - oss
  - self-hosted
  - saas
  - freemium
  - cli
summary:
  ja: オープンソースのシークレット管理プラットフォーム。環境ごとのシークレット管理、CLI による注入、Kubernetes Operator、動的シークレット、証明書管理、シークレットスキャンを備える。セルフホスト可。本体は MIT、ee ディレクトリは商用ライセンス。
  en: Open-source platform for secrets, certificates, and privileged access management.
useCases:
  - シークレット管理をオープンソースでセルフホストしたいとき
  - 環境ごとのシークレットを CLI でアプリに注入したいとき
  - Kubernetes へのシークレット配布もまとめて管理したいとき
links:
  website: https://infisical.com/
  repo: https://github.com/Infisical/infisical
  docs: https://infisical.com/docs
sources:
  github: Infisical/infisical
  npm: '@infisical/cli'
  versionFrom: github
license: MIT (ee 部分を除く)
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - typescript
  - go
relations:
  alternatives:
    - vault
    - doppler
security:
  caution: false
---

### CLI の準備

ログインしてプロジェクトを紐付け（.infisical.json が作られる）

```sh
infisical login
infisical init
```

### シークレットを注入して実行

```sh
infisical run --env=dev -- npm run dev
```

### シークレットの操作

```sh
infisical secrets set API_KEY=xxxx --env=dev
infisical secrets get API_KEY --env=dev
infisical export --env=prod --format=dotenv > .env
```
