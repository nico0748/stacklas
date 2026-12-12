---
name:
  en: BugSnag
aliases:
  - Bugsnag
  - SmartBear Insight Hub
  - Insight Hub
category:
  main: observability
  sub: error-tracking
tags:
  - saas
  - freemium
summary:
  ja: SmartBear のエラー監視・アプリ安定性管理 SaaS。モバイル（iOS／Android／React Native／Flutter／Unity）に強く、クラッシュの自動収集とリリースごとの「安定性スコア」で品質を追える。2025 年に製品名が SmartBear Insight Hub に変わったが、ドキュメントや SDK では BugSnag の名前が引き続き使われている。SDK は MIT、サービスは有料（無料プランあり）。
  en: Error monitoring and application stability management.
useCases:
  - モバイルアプリのクラッシュをリリースごとの安定性で追いたいとき
  - UnityやFlutterアプリのエラーを自動収集したいとき
  - 安定性スコアを目標にしてリリース品質を管理したいとき
links:
  website: https://www.bugsnag.com/
  repo: https://github.com/bugsnag/bugsnag-js
  docs: https://docs.bugsnag.com/
license: Proprietary
platforms:
  - ios
  - android
  - web
languages:
  - javascript
  - kotlin
  - swift
  - python
relations:
  alternatives:
    - sentry
    - rollbar
---

### JavaScript / Node.js

```sh
npm install @bugsnag/js
```

```js
import Bugsnag from '@bugsnag/js';

Bugsnag.start({
  apiKey: process.env.BUGSNAG_API_KEY,
  appVersion: '1.4.0',
  releaseStage: 'production',
});

Bugsnag.notify(new Error('Test error'));
```

### Python

```sh
pip install bugsnag
```

```python
import bugsnag

bugsnag.configure(
    api_key="<API_KEY>",
    project_root="/srv/app",
    release_stage="production",
)

try:
    risky()
except Exception as e:
    bugsnag.notify(e)
```
