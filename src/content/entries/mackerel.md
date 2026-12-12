---
name:
  en: Mackerel
aliases:
  - mackerel-agent
  - mkr
category:
  main: observability
  sub: monitoring
tags:
  - saas
  - freemium
  - cli
summary:
  ja: はてなが提供する国産のサーバー監視 SaaS。エージェントを入れるとホストのメトリクスを集め、「サービス／ロール」単位でホストを整理してグラフ・アラートを扱える。公式プラグインで MySQL・nginx 等の監視を追加でき、OpenTelemetry ベースのトレース（APM）とログにも対応した。エージェントと CLI（mkr）は Apache-2.0 の OSS、サービス本体は有料（無料プランあり）。
  en: Server monitoring and observability SaaS by Hatena.
useCases:
  - 日本語のサポートとドキュメントがあるサーバー監視 SaaS を使いたいとき
  - ホストをサービスとロールの単位で整理して監視したいとき
  - エージェントを入れてすぐに MySQL や nginx の監視を追加したいとき
links:
  website: https://mackerel.io/
  repo: https://github.com/mackerelio/mackerel-agent
  docs: https://mackerel.io/docs/
license: Proprietary
platforms:
  - linux
  - windows
  - web
languages:
  - go
relations:
  alternatives:
    - datadog
    - zabbix
---

### エージェントの導入（Ubuntu / Debian）

```sh
wget -q -O - https://mackerel.io/file/script/setup-all-apt-v2.sh | MACKEREL_APIKEY='<YOUR_API_KEY>' sh
```

### mackerel-agent.conf

`/etc/mackerel-agent/mackerel-agent.conf`（変更後は `sudo systemctl restart mackerel-agent`）

```toml
apikey = "<YOUR_API_KEY>"
roles = ["my-service:web"]

# 公式プラグイン（mackerel-agent-plugins）でメトリクスを追加
[plugin.metrics.nginx]
command = ["mackerel-plugin-nginx", "-port", "8080"]

# チェック監視（mackerel-check-plugins）
[plugin.checks.error_log]
command = ["check-log", "--file", "/var/log/nginx/error.log", "--pattern", "crit"]
```

### mkr（CLI）

```sh
mkr hosts --service my-service --role web
mkr status <hostId>
mkr update --status maintenance <hostId>
# サービスメトリクスを投稿（name<TAB>value<TAB>epoch を標準入力へ）
echo -e "app.signup.count\t12\t$(date +%s)" | mkr throw --service my-service
```
