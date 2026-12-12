---
name:
  en: Mage
aliases:
  - Mage AI
  - Mage OSS
  - mage-ai
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - self-hosted
  - gui
summary:
  ja: ノートブック風の UI でデータパイプラインを作るオープンソースのツール（Mage OSS）。Python・SQL・R のブロック（データローダー・トランスフォーマー・エクスポーター）をつないで ETL を書き、スケジュール実行・ログ・データのプレビュー・dbt 連携を備える。Apache-2.0。エンタープライズ向け機能や AI 支援は有料の Mage Pro。
  en: Build modern data pipelines locally — fast, visual, and production-ready.
useCases:
  - ノートブック感覚でETLパイプラインを作りたいとき
  - PythonとSQLのブロックを組み合わせてデータ処理を書きたいとき
  - データをプレビューしながらパイプラインを開発したいとき
links:
  website: https://www.mage.ai/
  repo: https://github.com/mage-ai/mage-ai
  docs: https://docs.mage.ai/
sources:
  github: mage-ai/mage-ai
  pypi: mage-ai
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
  - sql
relations:
  depends:
    - python
  alternatives:
    - airflow
    - dagster
---

### 起動

pip でプロジェクトを作って起動（http://localhost:6789）

```sh
pip install mage-ai
mage start my_project
```

Docker で起動

```sh
docker run -it -p 6789:6789 -v "$(pwd)":/home/src mageai/mageai \
  /app/run_app.sh mage start my_project
```

### ブロックの書き方

データローダーの例。次のブロックに DataFrame が渡る

```python
import pandas as pd

if 'data_loader' not in globals():
    from mage_ai.data_preparation.decorators import data_loader

@data_loader
def load_data(*args, **kwargs):
    return pd.read_csv('https://example.com/orders.csv')
```
