---
name:
  en: Automatisch
category:
  main: automation
  sub: workflow
tags:
  - oss
  - self-hosted
  - gui
summary:
  ja: Zapier のオープンソース代替を掲げるノーコードの業務自動化ツール。Slack・GitHub・Google スプレッドシートなどの連携をフローとして組み、データを自社サーバーに置いたまま運用できる。Community Edition は AGPL-3.0 で、ファイル名に .ee. を含む部分は商用の Enterprise ライセンス。
  en: The open source Zapier alternative.
useCases:
  - データを自社サーバーに置いたままノーコードで業務を自動化したいとき
  - SlackやGoogleスプレッドシートの連携をZapier以外で組みたいとき
links:
  website: https://automatisch.io/
  repo: https://github.com/automatisch/automatisch
  docs: https://automatisch.io/docs
sources:
  github: automatisch/automatisch
platforms:
  - linux
  - web
languages:
  - javascript
relations:
  depends:
    - docker
  alternatives:
    - zapier
    - n8n
    - activepieces
---

### Docker Compose で起動

```sh
git clone https://github.com/automatisch/automatisch.git
cd automatisch
docker compose up
```

初期アカウントは user@automatisch.io / sample（ログイン後に設定画面で変更する）

### フローを作る

1. Flows → Create flow
2. トリガー（Webhook、Scheduler、各サービスのイベントなど）を選んで接続
3. アクションを追加して前のステップの値をマッピング
4. Test で確認してから Publish で有効化
