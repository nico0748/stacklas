---
name:
  en: Sentry
aliases:
  - sentry-sdk
  - sentry-cli
  - self-hosted sentry
category:
  main: observability
  sub: error-tracking
tags:
  - saas
  - freemium
  - self-hosted
icon: devicon:sentry/sentry-original.svg
summary:
  ja: 例外・クラッシュをスタックトレース付きで集約するエラー監視サービス。パフォーマンス計測・セッションリプレイ・Cron 監視もある。本体は FSL-1.1-Apache-2.0（2 年後に Apache-2.0 へ移行する Fair Source で、競合サービス提供は不可）、SDK は MIT。
  en: Developer-first error tracking and performance monitoring.
useCases:
  - 本番で起きた例外をスタックトレース付きで把握したいとき
  - フロントエンドとバックエンドのエラーをまとめて監視したいとき
  - セッションリプレイでエラー発生時のユーザー操作を見たいとき
links:
  website: https://sentry.io/
  repo: https://github.com/getsentry/sentry
  docs: https://docs.sentry.io/
sources:
  github: getsentry/sentry
  versionScheme: calver
license: FSL-1.1-Apache-2.0
platforms:
  - linux
  - web
languages:
  - python
  - typescript
relations:
  alternatives:
    - rollbar
---

### Python SDK

```sh
pip install sentry-sdk
```

```python
import sentry_sdk

sentry_sdk.init(
    dsn="https://<key>@o0.ingest.sentry.io/<project_id>",
    environment="production",
    traces_sample_rate=0.2,   # パフォーマンス計測のサンプリング率
)

try:
    1 / 0
except ZeroDivisionError as e:
    sentry_sdk.capture_exception(e)
```

### Node.js SDK

```sh
npm install @sentry/node
```

```js
// instrument.mjs（node --import ./instrument.mjs app.mjs で先に読み込む）
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.2,
});
```

### セルフホスト

公式の Docker Compose 構成（推奨スペックは 4 CPU / 16GB RAM 以上）

```sh
git clone https://github.com/getsentry/self-hosted
cd self-hosted
./install.sh
docker compose up --wait
```
