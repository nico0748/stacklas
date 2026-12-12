---
name:
  en: AWS Step Functions
aliases:
  - Step Functions
  - sfn
  - Amazon States Language
category:
  main: automation
  sub: orchestration
tags:
  - saas
  - paid
  - gui
summary:
  ja: AWSのサーバーレスなワークフローオーケストレーションサービス。Amazon States Language（JSON）で状態遷移を定義し、Lambda・ECS・DynamoDB・SQS・Bedrockなど多数のAWSサービスを直接呼び出して、分岐・並列・リトライ・Mapを組める。Standard（最長1年）とExpressがあり、Workflow Studioで編集可。従量課金。
  en: Visual workflows for distributed applications.
useCases:
  - Lambdaなど複数のAWSサービスの呼び出しを分岐やリトライ付きでつなぎたいとき
  - サーバーを持たずに長時間の業務フローをAWS上で動かしたいとき
  - 大量のデータをMapで並列に処理したいとき
links:
  website: https://aws.amazon.com/step-functions/
  docs: https://docs.aws.amazon.com/step-functions/
license: Proprietary
platforms:
  - web
relations:
  alternatives:
    - temporal
---

### ステートマシン定義（ASL）

Lambda を呼んで失敗時はリトライ、1分待って終了

```json
{
  "StartAt": "Validate",
  "States": {
    "Validate": {
      "Type": "Task",
      "Resource": "arn:aws:states:::lambda:invoke",
      "Parameters": { "FunctionName": "validate-order", "Payload.$": "$" },
      "Retry": [{ "ErrorEquals": ["States.ALL"], "MaxAttempts": 3, "BackoffRate": 2 }],
      "Next": "Wait"
    },
    "Wait": { "Type": "Wait", "Seconds": 60, "Next": "Done" },
    "Done": { "Type": "Succeed" }
  }
}
```

### AWS CLI

```sh
aws stepfunctions create-state-machine --name order-flow \
  --definition file://order-flow.asl.json \
  --role-arn arn:aws:iam::123456789012:role/StepFunctionsRole
aws stepfunctions start-execution \
  --state-machine-arn arn:aws:states:ap-northeast-1:123456789012:stateMachine:order-flow \
  --input '{"orderId":"A-1"}'
aws stepfunctions describe-execution --execution-arn <execution-arn>
```
