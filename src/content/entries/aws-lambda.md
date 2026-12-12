---
name:
  en: AWS Lambda
aliases:
  - Lambda
category:
  main: infra
  sub: hosting
tags:
  - saas
  - serverless
  - freemium
summary:
  ja: AWS のイベント駆動型サーバーレス実行環境（FaaS）。関数コードを置くだけで、API Gateway・関数 URL・S3・SQS・EventBridge などのイベントを契機に自動でスケールして実行される。Node.js・Python・Java・.NET・Ruby に対応し、コンテナイメージでも動かせる。1回の実行は最大15分で、リクエスト数と実行時間（GB秒）の従量課金。
  en: Event-driven, serverless compute service from AWS.
useCases:
  - S3へのアップロードなどのイベントを契機に処理を動かしたいとき
  - サーバーを管理せずにAPIのバックエンドを動かしたいとき
  - 実行頻度の低い処理を使った分だけの料金で動かしたいとき
links:
  website: https://aws.amazon.com/lambda/
  docs: https://docs.aws.amazon.com/lambda/
license: Proprietary
platforms:
  - web
relations:
  depends:
    - aws
  alternatives:
    - cloudflare-workers
  pairs:
    - aws-step-functions
    - aws-cloudwatch
    - aws-x-ray
---

### ハンドラー

Node.js（index.mjs、ハンドラー名は index.handler）

```js
export const handler = async (event, context) => {
  const name = event.queryStringParameters?.name ?? 'world';
  return {
    statusCode: 200,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message: `hello ${name}` }),
  };
};
```

Python（lambda_function.py、ハンドラー名は lambda_function.lambda_handler）

```python
import json

def lambda_handler(event, context):
    return {"statusCode": 200, "body": json.dumps({"ok": True})}
```

### AWS CLI での操作

テスト実行（ペイロードを JSON のまま渡す）

```sh
aws lambda invoke --function-name my-func \
  --cli-binary-format raw-in-base64-out \
  --payload '{"name":"test"}' out.json && cat out.json
```

コードを zip で更新

```sh
zip function.zip index.mjs
aws lambda update-function-code --function-name my-func --zip-file fileb://function.zip
```

環境変数を設定（既存の値は置き換え）

```sh
aws lambda update-function-configuration --function-name my-func \
  --environment 'Variables={STAGE=prod,LOG_LEVEL=info}'
```

ログを追う

```sh
aws logs tail /aws/lambda/my-func --follow
```

### AWS SAM

template.yaml（HTTP API から呼ばれる関数）

```yaml
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31
Resources:
  HelloFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: src/
      Handler: index.handler
      Runtime: nodejs22.x
      MemorySize: 256
      Timeout: 10
      Events:
        Api:
          Type: HttpApi
          Properties: { Path: /hello, Method: get }
```

ビルドしてローカルで実行

```sh
sam build
sam local invoke HelloFunction --event events/event.json
sam local start-api
```

デプロイ（初回は --guided で samconfig.toml を作る）

```sh
sam deploy --guided
```
