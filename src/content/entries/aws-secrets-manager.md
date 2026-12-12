---
name:
  en: AWS Secrets Manager
aliases:
  - secretsmanager
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - paid
  - cli
summary:
  ja: AWS のマネージドなシークレット保管サービス。DB 認証情報や API キーを KMS で暗号化して保存し、IAM でアクセス制御、Lambda による自動ローテーションができる。シークレット数と API 呼び出し数に応じた従量課金。
  en: Centrally manage the lifecycle of secrets.
useCases:
  - AWS 上の DB パスワードを自動でローテーションしたいとき
  - アプリから IAM 権限で API キーを安全に取得したいとき
  - シークレットの管理を AWS のマネージドサービスに任せたいとき
links:
  website: https://aws.amazon.com/secrets-manager/
  docs: https://docs.aws.amazon.com/secretsmanager/
license: Proprietary
platforms:
  - web
  - linux
  - macos
  - windows
relations:
  alternatives:
    - vault
security:
  caution: false
---

### 作成と取得（AWS CLI）

JSON 形式のシークレットを作成

```sh
aws secretsmanager create-secret --name myapp/db \
  --secret-string '{"username":"admin","password":"s3cr3t"}'
```

値だけを取り出す

```sh
aws secretsmanager get-secret-value --secret-id myapp/db \
  --query SecretString --output text
```

### 更新とローテーション

新しい値を保存 / 自動ローテーションを即時実行

```sh
aws secretsmanager put-secret-value --secret-id myapp/db --secret-string '{"password":"new"}'
aws secretsmanager rotate-secret --secret-id myapp/db
```

### アプリから読む（Python / boto3）

```python
import boto3, json
sm = boto3.client("secretsmanager")
secret = json.loads(sm.get_secret_value(SecretId="myapp/db")["SecretString"])
```
