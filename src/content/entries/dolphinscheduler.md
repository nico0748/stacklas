---
name:
  en: Apache DolphinScheduler
aliases:
  - DolphinScheduler
  - PyDolphinScheduler
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - self-hosted
  - server
  - gui
icon: si:apachedolphinscheduler
summary:
  ja: 分散型でビジュアルな DAG のワークフロースケジューラ。Web UI のドラッグ＆ドロップでシェル・SQL・Python・Spark・Flink・DataX などのタスクを組み、依存関係・リトライ・補完実行（バックフィル）付きで定期実行する。中国のデータ基盤で広く使われ、Python SDK（PyDolphinScheduler）でコードからも定義できる。Apache Software Foundation のトップレベルプロジェクトで Apache-2.0。
  en: Modern data orchestration platform for creating high-performance workflows with low code.
links:
  website: https://dolphinscheduler.apache.org/
  repo: https://github.com/apache/dolphinscheduler
  docs: https://dolphinscheduler.apache.org/en-us/docs/latest
sources:
  github: apache/dolphinscheduler
platforms:
  - linux
  - web
languages:
  - java
  - python
  - sql
relations:
  alternatives:
    - airflow
---

### スタンドアロンで試す

http://localhost:12345/dolphinscheduler/ui に admin / dolphinscheduler123 でログイン

```sh
docker run --name dolphinscheduler-standalone-server -p 12345:12345 -p 25333:25333 -d \
  apache/dolphinscheduler-standalone-server:3.4.3
```

### Python でワークフローを定義（PyDolphinScheduler）

```python
from pydolphinscheduler.core.workflow import Workflow
from pydolphinscheduler.tasks.shell import Shell

with Workflow(name="tutorial", schedule="0 0 0 * * ? *", start_time="2026-01-01") as workflow:
    extract = Shell(name="extract", command="echo extract")
    load = Shell(name="load", command="echo load")
    extract >> load
    workflow.submit()
```
