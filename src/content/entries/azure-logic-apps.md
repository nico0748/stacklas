---
name:
  en: Azure Logic Apps
aliases:
  - Logic Apps
category:
  main: automation
  sub: workflow
tags:
  - saas
  - paid
  - gui
summary:
  ja: Azure のサーバーレスなワークフロー／システム連携サービス。1,400 以上のコネクタと JSON の Workflow Definition Language でクラウド・オンプレミスの連携を組み、ポータルのデザイナーや VS Code 拡張で開発する。実行回数課金の Consumption と、専用ホストで動かす Standard がある。Power Automate と同じワークフローエンジンを使う開発者・IT 部門向けの位置付け。
  en: Create and run automated workflows with little to no code.
useCases:
  - Azure上でSaaSとオンプレミスのシステムをコネクタでつなぎたいとき
  - VS Codeでシステム連携ワークフローを開発したいとき
  - 実行回数課金でサーバーレスに連携処理を動かしたいとき
links:
  website: https://azure.microsoft.com/products/logic-apps
  docs: https://learn.microsoft.com/azure/logic-apps/
license: Proprietary
platforms:
  - web
languages:
  - javascript
  - csharp
relations:
  alternatives:
    - power-automate
  pairs:
    - azure-key-vault
---

### ワークフロー定義（workflow.json）

HTTP で受けて応答を返す最小構成

```json
{
  "definition": {
    "$schema": "https://schema.management.azure.com/providers/Microsoft.Logic/schemas/2016-06-01/workflowdefinition.json#",
    "contentVersion": "1.0.0.0",
    "triggers": {
      "manual": { "type": "Request", "kind": "Http", "inputs": { "schema": {} } }
    },
    "actions": {
      "Response": {
        "type": "Response",
        "inputs": { "statusCode": 200, "body": "@concat('Hello, ', triggerBody()?['name'])" },
        "runAfter": {}
      }
    },
    "outputs": {}
  }
}
```

### Azure CLI で作成（Consumption）

```sh
az extension add --name logic
az logic workflow create --resource-group my-rg --location japaneast \
  --name my-workflow --definition workflow.json
az logic workflow list --resource-group my-rg -o table
```
