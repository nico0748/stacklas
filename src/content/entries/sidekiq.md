---
name:
  en: Sidekiq
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - library
  - paid
summary:
  ja: Ruby のバックグラウンドジョブ処理の定番。Redis（互換の Valkey・Dragonfly も可）をキューにしてマルチスレッドでジョブを実行し、Rails の Active Job のバックエンドとして広く使われる。リトライ、遅延実行、Web UI を備える。OSS 版は LGPL-3.0 で、バッチ・レート制限・定期実行などは有料の Sidekiq Pro / Enterprise。
  en: Simple, efficient background processing for Ruby.
useCases:
  - Railsアプリのメール送信などをバックグラウンドで処理したいとき
  - Active Jobのバックエンドに高速なジョブキューを使いたいとき
  - Web UIで失敗したジョブを確認して再実行したいとき
links:
  website: https://sidekiq.org/
  repo: https://github.com/sidekiq/sidekiq
  docs: https://github.com/sidekiq/sidekiq/wiki
sources:
  github: sidekiq/sidekiq
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
languages:
  - ruby
relations:
  depends:
    - redis
  pairs:
    - rails
---

### ジョブを定義して投入

```ruby
class HardJob
  include Sidekiq::Job
  sidekiq_options queue: "critical", retry: 5

  def perform(user_id, count)
    # 重い処理
  end
end

HardJob.perform_async(42, 5)
HardJob.perform_in(10.minutes, 42, 5)
```

### ワーカーの起動

```sh
bundle add sidekiq
bundle exec sidekiq -C config/sidekiq.yml
```

### Rails で使う

Active Job のアダプタにして、Web UI をマウント

```ruby
# config/application.rb
config.active_job.queue_adapter = :sidekiq

# config/routes.rb
require "sidekiq/web"
mount Sidekiq::Web => "/sidekiq"
```
