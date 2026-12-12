---
name:
  en: AWS Systems Manager Parameter Store
aliases:
  - Parameter Store
  - SSM Parameter Store
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - freemium
  - cli
summary:
  ja: AWS Systems Manager の設定値・シークレット保管機能。/myapp/prod/db_password のような階層名でパラメータを保存し、SecureString は KMS で暗号化、IAM でパス単位にアクセス制御できる。標準パラメータは追加料金なしで使え、ECS・Lambda・CloudFormation などから参照できる。自動ローテーションが必要なら AWS Secrets Manager を使う。
  en: Secure, hierarchical storage for configuration data and secrets.
useCases:
  - AWS 上のアプリの設定値を階層名で整理して保存したいとき
  - 追加料金をかけずに KMS で暗号化した値を保管したいとき
  - IAM でパス単位にパラメータへのアクセスを制限したいとき
links:
  website: https://aws.amazon.com/systems-manager/
  docs: https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html
license: Proprietary
platforms:
  - web
  - linux
  - macos
  - windows
relations:
  alternatives:
    - aws-secrets-manager
security:
  caution: false
---

### 保存と取得（AWS CLI）

```sh
aws ssm put-parameter --name /myapp/prod/db_password --value 's3cr3t' --type SecureString
aws ssm get-parameter --name /myapp/prod/db_password --with-decryption \
  --query Parameter.Value --output text
aws ssm get-parameters-by-path --path /myapp/prod --recursive --with-decryption
```

### CloudFormation から参照

```yaml
MasterUserPassword: '{{resolve:ssm-secure:/myapp/prod/db_password}}'
```

### ECS タスク定義で環境変数に注入

```json
"secrets": [
  { "name": "DB_PASSWORD", "valueFrom": "arn:aws:ssm:ap-northeast-1:123456789012:parameter/myapp/prod/db_password" }
]
```
