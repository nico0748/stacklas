---
name:
  en: Prefect
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - self-hosted
  - saas
  - freemium
  - framework
  - cli
icon: si:prefect
summary:
  ja: 普通の Python 関数にデコレータを付けるだけでリトライ・キャッシュ・スケジュール・監視付きのワークフローにできるオーケストレーター。セルフホストのサーバーとマネージドの Prefect Cloud がある。Apache-2.0。
  en: Workflow orchestration framework for building resilient data pipelines in Python.
useCases:
  - 既存のPython関数にデコレータを付けてワークフロー化したいとき
  - スクリプトにリトライやスケジュール、監視を後付けしたいとき
  - DAGを意識せずにPythonらしくデータパイプラインを書きたいとき
links:
  website: https://www.prefect.io/
  repo: https://github.com/PrefectHQ/prefect
  docs: https://docs.prefect.io/
sources:
  github: PrefectHQ/prefect
  pypi: prefect
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - dagster
---

### フローを書く

```python
from prefect import flow, task

@task(retries=3)
def fetch(n: int) -> int:
    return n * 2

@flow(log_prints=True)
def pipeline(n: int = 1):
    print(fetch(n))

if __name__ == "__main__":
    pipeline.serve(name="pipeline", cron="0 * * * *")
```

### サーバーと実行

ローカルの UI/API サーバー（http://127.0.0.1:4200）

```sh
prefect server start
```

デプロイを登録・実行

```sh
prefect deploy
prefect deployment run 'pipeline/pipeline'
```
