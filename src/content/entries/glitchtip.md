---
name:
  en: GlitchTip
aliases:
  - glitchtip
category:
  main: observability
  sub: error-tracking
tags:
  - oss
  - self-hosted
  - freemium
summary:
  ja: Sentry の SDK・API と互換のあるオープンソースのエラートラッキング。構成が軽く（PostgreSQL + Valkey/Redis）、稼働監視も備える。MIT ライセンスで GitLab 上で開発。ホスティング版もある。
  en: Open source, Sentry-compatible error tracking and uptime monitoring.
useCases:
  - Sentry互換のエラー監視を軽い構成でセルフホストしたいとき
  - 既存のSentry SDKを使ったままエラー収集先を移したいとき
  - エラー監視と稼働監視をOSSでまとめて運用したいとき
links:
  website: https://glitchtip.com/
  repo: https://gitlab.com/glitchtip/glitchtip-backend
  docs: https://glitchtip.com/documentation
license: MIT
platforms:
  - linux
  - web
languages:
  - python
  - typescript
relations:
  alternatives:
    - sentry
---

### Docker Compose で起動

公式のサンプル Compose を取得し、`SECRET_KEY` や `GLITCHTIP_DOMAIN` を書き換えて起動

```sh
curl -o compose.yml https://glitchtip.com/assets/compose.sample.yml
# SECRET_KEY を生成して compose.yml に設定
openssl rand -hex 32
docker compose up -d
```

### アプリからの送信

Sentry SDK をそのまま使い、DSN を GlitchTip のプロジェクトのものにする

```python
import sentry_sdk

sentry_sdk.init(
    dsn="https://<key>@glitchtip.example.com/<project_id>",
    traces_sample_rate=0.1,
)
```

```js
import * as Sentry from '@sentry/node';

Sentry.init({ dsn: process.env.GLITCHTIP_DSN });
```
