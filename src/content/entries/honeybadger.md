---
name:
  en: Honeybadger
aliases:
  - honeybadger.io
category:
  main: observability
  sub: error-tracking
tags:
  - saas
  - freemium
icon: si:honeybadger
summary:
  ja: エラー監視・稼働監視（Uptime）・Cron／ハートビート監視・ログ分析（Insights）をまとめた開発者向け SaaS。Ruby on Rails コミュニティで定番で、Python・JavaScript・PHP・Elixir・Go などにも SDK がある。料金体系がシンプルで小規模チームに人気。SDK は MIT、サービスは有料（無料プランあり）。
  en: Error tracking, uptime and cron monitoring for developers.
useCases:
  - Railsアプリのエラーをシンプルな料金体系で監視したいとき
  - エラー監視とCronジョブの死活監視を1つのサービスで済ませたいとき
  - 小規模チームで稼働監視も含めた監視をまとめたいとき
links:
  website: https://www.honeybadger.io/
  repo: https://github.com/honeybadger-io/honeybadger-ruby
  docs: https://docs.honeybadger.io/
license: Proprietary
platforms:
  - web
languages:
  - ruby
  - python
  - javascript
  - php
relations:
  alternatives:
    - sentry
    - rollbar
    - bugsnag
  pairs:
    - rails
---

### Ruby on Rails

```sh
bundle add honeybadger
bundle exec honeybadger install <API_KEY>   # config/honeybadger.yml を生成してテスト通知を送る
```

```ruby
begin
  charge!(order)
rescue => e
  Honeybadger.notify(e, context: { order_id: order.id })
end
```

### Python

```sh
pip install honeybadger
```

```python
from honeybadger import honeybadger

honeybadger.configure(api_key="<API_KEY>", environment="production")
honeybadger.notify(exception)
```

### Cron の死活監視（Check-in）

ジョブの最後に Check-in URL を叩くと、期限内に届かなかったときに通知される

```sh
0 3 * * * /usr/local/bin/backup.sh && curl -fsS https://api.honeybadger.io/v1/check_in/<CHECK_IN_ID>
```
