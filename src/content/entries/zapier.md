---
name:
  en: Zapier
category:
  main: automation
  sub: workflow
tags:
  - saas
  - freemium
  - gui
icon: si:zapier
summary:
  ja: 数千の SaaS をノーコードでつなぐ iPaaS の代表格。トリガー → アクションの「Zap」で自動化を組み、AI ステップやエージェント機能もある。無料プランはタスク数・機能に制限があるクラウド専用サービス。
  en: Automate workflows across thousands of apps without code.
useCases:
  - プログラミングなしで SaaS 同士をすぐにつなぎたいとき
  - フォーム回答をスプレッドシートや Slack に自動で流したいとき
  - 対応アプリの多さを優先して非エンジニアが自動化を作りたいとき
links:
  website: https://zapier.com/
  docs: https://help.zapier.com/
license: Proprietary
platforms:
  - web
languages:
  - javascript
  - python
relations:
  alternatives:
    - make
---

### Webhooks by Zapier

「Catch Hook」トリガーで発行された URL にデータを送って Zap を起動

```sh
curl -X POST https://hooks.zapier.com/hooks/catch/123456/abcdef/ \
  -H 'Content-Type: application/json' -d '{"email":"a@example.com"}'
```

### Code by Zapier（Python）

前のステップの値は input_data、戻り値は output に入れる

```python
name = input_data["name"].strip().title()
output = {"name": name, "length": len(name)}
```

### 独自連携の開発（Platform CLI）

自社サービスの Zapier 連携を作って公開

```sh
npm install -g zapier-platform-cli
zapier login
zapier init my-app
zapier push
```
