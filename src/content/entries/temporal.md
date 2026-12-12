---
name:
  en: Temporal
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - self-hosted
  - saas
  - paid
  - server
  - cli
icon: si:temporal
summary:
  ja: 障害やデプロイを挟んでも処理を最後までやり切る「Durable Execution」基盤。ワークフローを通常のコード（Go・Java・TypeScript・Python・.NET など）で書き、状態の永続化・リトライ・タイマーをサーバーが担う。Uber の Cadence 由来。MIT。マネージドの Temporal Cloud は有料。
  en: Durable execution platform for resilient applications.
useCases:
  - 決済や注文など途中で落ちても最後までやり切る処理を書きたいとき
  - 数日から数か月続く業務フローを通常のコードで実装したいとき
  - マイクロサービス間の処理をリトライやタイマー付きで確実につなぎたいとき
links:
  website: https://temporal.io/
  repo: https://github.com/temporalio/temporal
  docs: https://docs.temporal.io/
sources:
  github: temporalio/temporal
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - java
  - typescript
  - python
  - csharp
  - ruby
  - php
relations:
  pairs:
    - postgresql
---

### 開発用サーバー

CLI を入れてローカルサーバーと Web UI（http://localhost:8233）を起動

```sh
brew install temporal
temporal server start-dev
```

### ワークフロー（Python SDK）

```python
from datetime import timedelta
from temporalio import activity, workflow

@activity.defn
async def greet(name: str) -> str:
    return f"Hello, {name}!"

@workflow.defn
class GreetingWorkflow:
    @workflow.run
    async def run(self, name: str) -> str:
        return await workflow.execute_activity(
            greet, name, start_to_close_timeout=timedelta(seconds=10)
        )
```

### CLI

ワークフローの開始 / 一覧 / 詳細

```sh
temporal workflow start --task-queue hello --type GreetingWorkflow --input '"Temporal"'
temporal workflow list
temporal workflow describe --workflow-id <id>
```
