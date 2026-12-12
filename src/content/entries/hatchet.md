---
name:
  en: Hatchet
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - self-hosted
  - saas
  - cli
summary:
  ja: PostgreSQL を土台にしたバックグラウンドタスク・ワークフローのオーケストレーション基盤。タスクキュー、DAG、Durable Execution（耐障害な長時間処理）、リトライ、レート制限、同時実行制御、cron を備え、AI エージェントの実行基盤にも使われる。Python・TypeScript・Go・Ruby の SDK があり、Celery や BullMQ、Temporal の代替として位置付けられる。マネージドの Hatchet Cloud もある。MIT。
  en: Platform for orchestrating background tasks, AI agents, and durable workflows at scale.
useCases:
  - PostgreSQLだけでタスクキューとワークフローを運用したいとき
  - AIエージェントの長時間処理を耐障害に実行したいとき
  - Celeryから同時実行制御付きの基盤に移りたいとき
links:
  website: https://hatchet.run/
  repo: https://github.com/hatchet-dev/hatchet
  docs: https://docs.hatchet.run/
sources:
  github: hatchet-dev/hatchet
  pypi: hatchet-sdk
  versionFrom: github
platforms:
  - linux
  - macos
languages:
  - go
  - python
  - typescript
  - ruby
relations:
  depends:
    - postgresql
  alternatives:
    - celery
    - bullmq
    - temporal
---

### ローカルでサーバーを起動

CLI を入れて Docker 上にサーバーと UI を起動

```sh
curl -fsSL https://install.hatchet.run/install.sh | bash
hatchet server start
```

### タスクとワーカー（Python）

環境変数 HATCHET_CLIENT_TOKEN に API トークンを設定しておく

```python
from hatchet_sdk import Context, Hatchet

hatchet = Hatchet()

@hatchet.task()
def simple(input: None, ctx: Context) -> dict[str, str]:
    return {"result": "Hello, world!"}

if __name__ == "__main__":
    worker = hatchet.worker("test-worker", workflows=[simple])
    worker.start()
```

別プロセスから実行

```python
simple.run()
```
