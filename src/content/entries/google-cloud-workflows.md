---
name:
  en: Google Cloud Workflows
aliases:
  - Cloud Workflows
  - gcloud workflows
category:
  main: automation
  sub: orchestration
tags:
  - saas
  - paid
icon: devicon:googlecloud/googlecloud-original.svg
summary:
  ja: Google Cloud のサーバーレスなワークフローオーケストレーションサービス。YAML か JSON で手順を書き、Cloud Run・Cloud Run functions・BigQuery などの Google Cloud API や任意の HTTP API を、分岐・並列・リトライ付きで順に呼び出す。コネクタで認証付きの API 呼び出しを簡潔に書け、Cloud Scheduler や Eventarc から起動できる。実行ステップ数に応じた従量課金（無料枠あり）。
  en: Orchestrate Google Cloud and HTTP-based API services with serverless workflows.
useCases:
  - Cloud RunやBigQueryのAPI呼び出しを順番につなぎたいとき
  - サーバーを持たずにGoogle Cloud上で分岐やリトライ付きの処理を組みたいとき
  - Cloud Schedulerから定期的に一連のAPI処理を実行したいとき
links:
  website: https://cloud.google.com/workflows
  docs: https://cloud.google.com/workflows/docs
license: Proprietary
platforms:
  - web
languages:
  - yaml
relations:
  alternatives:
    - aws-step-functions
  pairs:
    - google-secret-manager
---

### ワークフロー定義（workflow.yaml）

API で取得した値で分岐して通知する

```yaml
main:
  params: [input]
  steps:
    - getUser:
        call: http.get
        args:
          url: ${"https://api.example.com/users/" + input.userId}
        result: user
    - checkActive:
        switch:
          - condition: ${user.body.active == true}
            next: notify
        next: end
    - notify:
        call: http.post
        args:
          url: https://hooks.example.com/notify
          body:
            name: ${user.body.name}
        result: res
    - done:
        return: ${res.code}
```

### gcloud でデプロイ・実行

```sh
gcloud workflows deploy my-workflow --source=workflow.yaml --location=asia-northeast1
gcloud workflows run my-workflow --location=asia-northeast1 --data='{"userId":"42"}'
gcloud workflows executions list my-workflow --location=asia-northeast1
```
