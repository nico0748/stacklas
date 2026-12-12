---
name:
  en: Apache Airflow
aliases:
  - airflow
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - self-hosted
  - framework
  - cli
icon: devicon:apacheairflow/apacheairflow-original.svg
summary:
  ja: Python で DAG（タスクの依存グラフ）を書いてスケジュール実行・監視するワークフローオーケストレーターの定番。ETL やデータパイプラインに広く使われ、Airflow 3 で Task SDK や新 UI が入った。Apache-2.0。
  en: Platform to programmatically author, schedule, and monitor workflows.
useCases:
  - PythonでETLの依存関係を書いて定期実行したいとき
  - 多数のデータパイプラインを1か所で監視・再実行したいとき
  - 豊富なプロバイダ連携を使ってクラウドのデータ処理を組みたいとき
links:
  website: https://airflow.apache.org/
  repo: https://github.com/apache/airflow
  docs: https://airflow.apache.org/docs/
sources:
  github: apache/airflow
  pypi: apache-airflow
platforms:
  - linux
  - macos
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - prefect
    - dagster
    - kestra
---

### ローカルで試す

全コンポーネントをまとめて起動（初回は admin ユーザーを自動作成）

```sh
pip install apache-airflow
airflow standalone
```

### DAG を書く（TaskFlow API）

`dags/` に置くと自動で読み込まれる

```python
from datetime import datetime
from airflow.sdk import dag, task

@dag(schedule="@daily", start_date=datetime(2026, 1, 1), catchup=False)
def etl():
    @task
    def extract():
        return [1, 2, 3]

    @task
    def load(rows):
        print(sum(rows))

    load(extract())

etl()
```

### CLI

DAG 一覧 / 1回だけテスト実行

```sh
airflow dags list
airflow dags test etl
```
