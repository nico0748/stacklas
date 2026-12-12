---
name:
  en: Azure Data Factory
aliases:
  - ADF
  - Data Factory
category:
  main: automation
  sub: orchestration
tags:
  - saas
  - paid
  - gui
icon: devicon:azuredatafactory/azuredatafactory-original.svg
summary:
  ja: Azureのマネージドなデータ統合（ETL/ELT）・オーケストレーションサービス。多数のコネクタでクラウド／オンプレミスのデータをコピーし、パイプライン上でデータフロー・Databricks等のアクティビティをスケジュールやイベントで実行する。セルフホステッド統合ランタイムでオンプレミスにも接続可。従量課金。
  en: Hybrid data integration service that simplifies ETL at scale.
useCases:
  - Azure上でクラウドとオンプレミスのデータを集約するETLを組みたいとき
  - GUIでデータコピーのパイプラインを作ってスケジュール実行したいとき
  - Databricksの処理をパイプラインに組み込みたいとき
links:
  website: https://azure.microsoft.com/products/data-factory
  docs: https://learn.microsoft.com/azure/data-factory/
license: Proprietary
platforms:
  - web
languages:
  - sql
relations:
  alternatives:
    - airflow
  pairs:
    - azure-key-vault
---

### パイプライン定義（Copy アクティビティ）

```json
{
  "name": "CopySalesPipeline",
  "properties": {
    "activities": [
      {
        "name": "CopyFromBlobToSql",
        "type": "Copy",
        "inputs": [{ "referenceName": "SalesCsv", "type": "DatasetReference" }],
        "outputs": [{ "referenceName": "SalesTable", "type": "DatasetReference" }],
        "typeProperties": {
          "source": { "type": "DelimitedTextSource" },
          "sink": { "type": "AzureSqlSink" }
        }
      }
    ]
  }
}
```

### Azure CLI で実行・確認

```sh
az extension add --name datafactory
az datafactory pipeline create-run --resource-group my-rg \
  --factory-name my-adf --name CopySalesPipeline
az datafactory pipeline-run show --resource-group my-rg \
  --factory-name my-adf --run-id <run-id>
```
