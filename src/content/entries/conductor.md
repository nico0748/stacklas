---
name:
  en: Conductor
aliases:
  - Netflix Conductor
  - Conductor OSS
  - Orkes Conductor
category:
  main: automation
  sub: orchestration
tags:
  - oss
  - server
  - cli
summary:
  ja: Netflix 発のワークフロー／マイクロサービス・オーケストレーションエンジン。JSON で定義したワークフローのタスク（HTTP 呼び出し、ワーカー、分岐、待機、人の承認、AI エージェントなど）を状態を永続化しながら実行する Durable Execution 基盤。Netflix のリポジトリは 2023年末に開発を終了し、現在は Orkes とコミュニティが conductor-oss として開発している。Apache-2.0。
  en: Open-source durable execution for workflows, microservices, and AI agents. Created at Netflix.
useCases:
  - マイクロサービスの呼び出しを状態を永続化しながらつなぎたいとき
  - JSONで定義したワークフローに人の承認や待機を組み込みたいとき
  - 言語を問わないワーカーでDurable Executionを実現したいとき
links:
  website: https://conductor-oss.org/
  repo: https://github.com/conductor-oss/conductor
  docs: https://docs.conductor-oss.org/
sources:
  github: conductor-oss/conductor
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - python
  - typescript
  - go
  - csharp
relations:
  alternatives:
    - temporal
---

### サーバーを起動

CLI で起動（http://localhost:8080 に UI）

```sh
npm install -g @conductor-oss/conductor-cli
conductor server start
```

Docker で起動

```sh
docker run -p 8080:8080 conductoross/conductor:latest
```

### ワークフロー定義（workflow.json）

```json
{
  "name": "hello_workflow",
  "version": 1,
  "schemaVersion": 2,
  "tasks": [
    {
      "name": "get_ip",
      "taskReferenceName": "get_ip_ref",
      "type": "HTTP",
      "inputParameters": {
        "http_request": { "uri": "https://httpbin.org/ip", "method": "GET" }
      }
    }
  ]
}
```

### 登録と実行

```sh
conductor workflow create workflow.json
conductor workflow start -w hello_workflow --sync
```
