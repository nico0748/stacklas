---
name:
  en: Datadog
aliases:
  - dd-agent
  - ddtrace
category:
  main: observability
  sub: monitoring
tags:
  - saas
  - paid
icon: devicon:datadog/datadog-original.svg
summary:
  ja: メトリクス・APM・ログ・RUM・セキュリティ監視を一つにまとめた商用 SaaS。エージェントを入れるだけで多数のインテグレーションが使える。ホスト数・データ量課金なのでコストに注意。
  en: Cloud monitoring and security platform for infrastructure, applications and logs.
useCases:
  - インフラ・APM・ログを1つの SaaS で横断的に監視したいとき
  - エージェントを入れるだけで AWS や DB などの監視を始めたいとき
  - 監視基盤の運用を自前でせずにマネージドに任せたいとき
links:
  website: https://www.datadoghq.com/
  docs: https://docs.datadoghq.com/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - go
  - python
relations:
  alternatives:
    - new-relic
    - grafana
---

### Agent の導入

Linux ホストにインストール（DD_SITE はアカウントのリージョンに合わせる）

```sh
DD_API_KEY=<API_KEY> DD_SITE="datadoghq.com" \
  bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
sudo datadog-agent status
```

Docker で起動

```sh
docker run -d --name dd-agent \
  -e DD_API_KEY=<API_KEY> -e DD_SITE="datadoghq.com" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  gcr.io/datadoghq/agent:7
```

Helm（Kubernetes）

```sh
helm repo add datadog https://helm.datadoghq.com
helm install datadog-agent datadog/datadog \
  --set datadog.apiKey=<API_KEY> --set datadog.site=datadoghq.com
```

### APM（Python / Node.js）

```sh
pip install ddtrace
DD_SERVICE=myapp DD_ENV=prod DD_VERSION=1.0.0 ddtrace-run python app.py
```

```js
// 他のモジュールより先に読み込む
require('dd-trace').init({ service: 'myapp', env: 'prod' });
```

### メトリクスクエリ

ダッシュボード／モニターで使うクエリ構文

```text
avg:system.cpu.user{env:prod} by {host}
sum:trace.http.request.errors{service:myapp}.as_count()
```
