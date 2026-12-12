---
name:
  en: Dagster
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - self-hosted
  - saas
  - freemium
  - framework
summary:
  ja: データ資産（テーブル・ファイル・モデル）単位でパイプラインを定義する「アセット指向」のデータオーケストレーター。リネージ表示、型付き I/O、dbt 連携が強み。マネージドの Dagster+ もある。Apache-2.0。
  en: Cloud-native orchestration of data pipelines built for developer productivity.
useCases:
  - テーブルやモデルなどのデータ資産単位でパイプラインを管理したいとき
  - dbtのモデルとPythonの処理をまとめてオーケストレーションしたいとき
  - データのリネージを可視化して影響範囲を把握したいとき
links:
  website: https://dagster.io/
  repo: https://github.com/dagster-io/dagster
  docs: https://docs.dagster.io/
sources:
  github: dagster-io/dagster
  pypi: dagster
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  pairs:
    - duckdb
---

### プロジェクト作成と起動

雛形を作って UI を起動（http://localhost:3000）

```sh
uvx create-dagster@latest project my_project
cd my_project
dg dev
```

### アセットを定義

```python
import dagster as dg

@dg.asset
def raw_orders() -> list[dict]:
    return [{"id": 1, "amount": 100}]

@dg.asset
def order_total(raw_orders: list[dict]) -> int:
    return sum(o["amount"] for o in raw_orders)

defs = dg.Definitions(assets=[raw_orders, order_total])
```

単一ファイルで UI を起動

```sh
dagster dev -f definitions.py
```
