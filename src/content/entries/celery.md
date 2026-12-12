---
name:
  en: Celery
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - library
  - cli
icon: si:celery
summary:
  ja: Python の分散タスクキューの定番。関数を @app.task にするだけで、Redis や RabbitMQ をブローカーにしてワーカーで非同期実行でき、リトライ、定期実行（celery beat）、chain・group・chord によるワークフロー（Canvas）を備える。Django・Flask・FastAPI のバックグラウンド処理で広く使われ、Airflow の CeleryExecutor の土台でもある。BSD-3-Clause。
  en: Distributed task queue.
useCases:
  - DjangoやFastAPIの重い処理を非同期のワーカーに回したいとき
  - Pythonで定期実行タスクをcelery beatで管理したいとき
  - 複数のタスクを並列実行して結果をまとめたいとき
links:
  repo: https://github.com/celery/celery
  docs: https://docs.celeryq.dev/
sources:
  github: celery/celery
  pypi: celery
platforms:
  - linux
  - macos
languages:
  - python
relations:
  depends:
    - python
  pairs:
    - redis
    - django
---

### タスクを定義する（tasks.py）

```python
from celery import Celery

app = Celery("tasks", broker="redis://localhost:6379/0", backend="redis://localhost:6379/1")

@app.task(bind=True, max_retries=3)
def send_report(self, user_id):
    try:
        ...
    except ConnectionError as exc:
        raise self.retry(exc=exc, countdown=60)
```

### ワーカー・スケジューラの起動

```sh
celery -A tasks worker --loglevel=INFO
celery -A tasks beat --loglevel=INFO
celery -A tasks inspect active
```

### 呼び出し

```python
send_report.delay(42)
send_report.apply_async(args=[42], countdown=300)

from celery import chain
chain(fetch.s(1), process.s(), store.s())()
```
