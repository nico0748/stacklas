---
name:
  en: Rollbar
aliases:
  - pyrollbar
  - rollbar.js
category:
  main: observability
  sub: error-tracking
tags:
  - saas
  - freemium
icon: si:rollbar
summary:
  ja: アプリのエラーをリアルタイムに収集・グルーピングして通知する商用 SaaS。デプロイ追跡やテレメトリ（直前の操作ログ）付きで原因を追える。SDK は MIT だがサービス本体はプロプライエタリ。
  en: Real-time error tracking and debugging for developers.
useCases:
  - 本番アプリのエラーをリアルタイムに集約して通知を受けたいとき
  - どのデプロイでエラーが増えたかを追跡したいとき
  - エラー直前の操作ログから原因を調べたいとき
links:
  website: https://rollbar.com/
  repo: https://github.com/rollbar/rollbar.js
  docs: https://docs.rollbar.com/
license: Proprietary
platforms:
  - web
languages:
  - javascript
  - python
  - ruby
  - php
---

### Python

```sh
pip install rollbar
```

```python
import rollbar

rollbar.init("POST_SERVER_ITEM_ACCESS_TOKEN", environment="production")

try:
    main()
except Exception:
    rollbar.report_exc_info()

rollbar.report_message("Something happened", "warning")
```

### JavaScript（Node.js / ブラウザ）

```sh
npm install rollbar
```

```js
const Rollbar = require('rollbar');

const rollbar = new Rollbar({
  accessToken: process.env.ROLLBAR_ACCESS_TOKEN,
  captureUncaught: true,
  captureUnhandledRejections: true,
  environment: 'production',
});

rollbar.error('Something went wrong', { userId: 42 });
```

### デプロイの記録

API でデプロイを通知し、エラーとリリースを紐付ける

```sh
curl https://api.rollbar.com/api/1/deploy \
  -H "X-Rollbar-Access-Token: $ROLLBAR_ACCESS_TOKEN" \
  -F environment=production \
  -F revision=$(git rev-parse HEAD) \
  -F local_username=$(whoami)
```
