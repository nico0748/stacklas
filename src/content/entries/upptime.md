---
name:
  en: Upptime
aliases:
  - upptime
category:
  main: observability
  sub: monitoring
tags:
  - oss
icon: si:upptime
summary:
  ja: GitHub Actions・Issues・Pages だけで動くサーバーレスな稼働監視とステータスページ。テンプレートリポジトリから作り、`.upptimerc.yml` に URL を書くと数分おきにチェックして応答時間を記録し、障害時は Issue を自動で起票する。サーバー不要・無料で始められる。MIT。
  en: Uptime monitor and status page powered by GitHub Actions, Issues, and Pages.
useCases:
  - サーバーを用意せずに GitHub だけで稼働監視を始めたいとき
  - 障害を GitHub の Issue として自動で記録したいとき
  - GitHub Pages で無料のステータスページを公開したいとき
links:
  website: https://upptime.js.org/
  repo: https://github.com/upptime/upptime
  docs: https://upptime.js.org/docs/
sources:
  github: upptime/upptime
platforms:
  - web
languages:
  - typescript
  - yaml
relations:
  alternatives:
    - uptime-kuma
  pairs:
    - github-actions
---

### セットアップ

1. https://github.com/upptime/upptime の「Use this template」で自分のリポジトリを作る
2. リポジトリのシークレット `GH_PAT` に Personal Access Token を登録する
3. `.upptimerc.yml` を編集して push すると、Actions が監視とステータスページの生成を始める

### .upptimerc.yml

```yaml
owner: your-github-user
repo: status

sites:
  - name: Website
    url: https://example.com
  - name: API
    url: https://api.example.com/health
    expectedStatusCodes:
      - 200
      - 204

status-website:
  cname: status.example.com
  name: Example Status
```
