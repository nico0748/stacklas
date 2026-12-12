---
name:
  en: Uptime Kuma
aliases:
  - uptime-kuma
category:
  main: observability
  sub: monitoring
tags:
  - oss
  - self-hosted
  - gui
icon: si:uptimekuma
summary:
  ja: セルフホスト型の死活監視ツール。HTTP(S)・TCP・Ping・DNS・Docker コンテナなどを監視し、Slack・Discord・メール等へ通知、ステータスページも公開できる。MIT。
  en: A fancy self-hosted monitoring tool.
useCases:
  - 自宅サーバーや VPS で Web 画面から死活監視を設定したいとき
  - サービスが落ちたら Slack や Discord に通知したいとき
  - セルフホストでステータスページを公開したいとき
links:
  website: https://uptime.kuma.pet/
  repo: https://github.com/louislam/uptime-kuma
  docs: https://github.com/louislam/uptime-kuma/wiki
sources:
  github: louislam/uptime-kuma
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - javascript
relations:
  pairs:
    - docker
---

### 起動

Docker（v2 系。http://localhost:3001 で初期ユーザーを作成）

```sh
docker run -d --restart=always -p 3001:3001 -v uptime-kuma:/app/data --name uptime-kuma louislam/uptime-kuma:2
```

ローカルからのみアクセスさせる場合

```sh
docker run -d --restart=always -p 127.0.0.1:3001:3001 -v uptime-kuma:/app/data --name uptime-kuma louislam/uptime-kuma:2
```

### Docker Compose

```yaml
services:
  uptime-kuma:
    image: louislam/uptime-kuma:2
    restart: unless-stopped
    ports:
      - "3001:3001"
    volumes:
      - ./data:/app/data
      # Docker コンテナ監視をする場合
      - /var/run/docker.sock:/var/run/docker.sock:ro
```

### Push モニター

cron ジョブなどから定期的に叩き、途絶えたらアラート（URL は UI で発行される）

```sh
curl -fsS "https://kuma.example.com/api/push/<PUSH_TOKEN>?status=up&msg=OK&ping="
```
