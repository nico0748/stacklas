---
name:
  en: Huginn
category:
  main: automation
  sub: workflow
tags:
  - oss
  - self-hosted
  - server
  - gui
summary:
  ja: 自分のサーバーで動かす「ハックできる IFTTT / Zapier」。Web ページの監視・RSS・API の取得などを行う Agent を有向グラフでつなぎ、イベントを受け渡して通知や自動処理を行う。Agent は gem として追加できる。Ruby on Rails 製で MIT ライセンス。
  en: Create agents that monitor and act on your behalf.
useCases:
  - Web ページの更新や RSS を自前サーバーで監視して通知したいとき
  - 外部 SaaS にデータを預けずに個人用の自動化を組みたいとき
  - Ruby で独自の Agent を書いて処理を拡張したいとき
links:
  repo: https://github.com/huginn/huginn
  docs: https://github.com/huginn/huginn/wiki
sources:
  github: huginn/huginn
platforms:
  - linux
  - web
languages:
  - ruby
relations:
  depends:
    - docker
  alternatives:
    - ifttt
    - zapier
    - n8n
---

### Docker で起動

全プロセス入りのイメージ（http://localhost:3000 に admin でログイン。パスワードは初回のコンテナログに出る）

```sh
docker run -it -p 3000:3000 ghcr.io/huginn/huginn
```

### WebsiteAgent の設定例

ページの変化を監視して見出しとリンクをイベントにする

```json
{
  "url": "https://example.com/news",
  "type": "html",
  "mode": "on_change",
  "expected_update_period_in_days": "2",
  "extract": {
    "title": { "css": "h2 a", "value": "string(.)" },
    "url": { "css": "h2 a", "value": "@href" }
  }
}
```

### Liquid でメッセージを整形

後段の Agent（メール・Slack など）のオプションでイベントの値を埋め込む

```text
{{ title }} - {{ url }}
```
