---
name:
  en: Workato
category:
  main: automation
  sub: workflow
tags:
  - saas
  - paid
  - gui
summary:
  ja: 企業向け iPaaS の代表格。「レシピ」と呼ぶワークフローで SaaS・オンプレミス・データベースをつなぎ、API 管理やイベントストリーム、AI エージェント（Genies）までを一つの基盤で扱う。権限管理や監査などガバナンス機能が厚い。無料プランのないクラウド専用の有料サービスで、独自コネクタは Ruby の Connector SDK で作る。
  en: Enterprise automation and integration platform.
useCases:
  - 権限管理や監査が求められる企業で SaaS 連携を統制したいとき
  - オンプレミスのデータベースとクラウド SaaS をつなぎたいとき
  - 部門をまたぐ大規模な業務自動化を一つの基盤に集約したいとき
links:
  website: https://www.workato.com/
  docs: https://docs.workato.com/
license: Proprietary
platforms:
  - web
languages:
  - ruby
relations:
  alternatives:
    - zapier
    - make
---

### カスタムコネクタ（Connector SDK）

Ruby の DSL で認証・テスト・アクションを定義する

```ruby
{
  title: "My API",
  connection: {
    fields: [{ name: "api_key", control_type: "password" }],
    authorization: {
      type: "custom_auth",
      apply: lambda do |connection|
        headers("Authorization": "Bearer #{connection['api_key']}")
      end
    },
    base_uri: lambda { |_connection| "https://api.example.com" }
  },
  test: lambda { |_connection| get("/me") },
  actions: {
    get_user: {
      input_fields: lambda { |_object_definitions| [{ name: "id" }] },
      execute: lambda { |_connection, input| get("/users/#{input['id']}") }
    }
  }
}
```

### SDK の CLI でローカル実行・アップロード

```sh
gem install workato-connector-sdk
workato new connectors/my_api
workato exec test
workato exec actions.get_user.execute --input=fixtures/input.json
workato push
```
