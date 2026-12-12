---
name:
  en: Doppler
category:
  main: security
  sub: secret-injection
tags:
  - saas
  - freemium
  - cli
summary:
  ja: クラウド型のシークレット管理（SecretOps）サービス。プロジェクト × 環境（dev/stg/prd）ごとに値を管理し、CLI の doppler run で環境変数として注入、各種クラウドや CI へ同期できる。CLI は Apache-2.0、サービス本体はプロプライエタリ（無料プランあり）。
  en: Centralized secrets management platform.
useCases:
  - dev・stg・prd の環境ごとのシークレットをチームで一元管理したいとき
  - doppler run でアプリに環境変数としてシークレットを渡したいとき
  - 管理しているシークレットを各クラウドや CI へ同期したいとき
links:
  website: https://www.doppler.com/
  repo: https://github.com/DopplerHQ/cli
  docs: https://docs.doppler.com/
sources:
  github: DopplerHQ/cli
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - go
relations:
  alternatives:
    - dotenvx
security:
  caution: false
---

### セットアップ

ログインしてディレクトリにプロジェクト・環境を紐付け

```sh
doppler login
doppler setup
```

### 注入して実行

```sh
doppler run -- npm start
doppler run --config prd -- ./deploy.sh
```

### シークレットの操作

```sh
doppler secrets set API_KEY=xxxx
doppler secrets get API_KEY --plain
doppler secrets download --no-file --format env > .env
```
