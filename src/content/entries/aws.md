---
name:
  en: AWS
aliases:
  - Amazon Web Services
  - AWS CLI
  - awscli
category:
  main: infra
  sub: hosting
tags:
  - saas
  - freemium
  - cli
icon: devicon:amazonwebservices/amazonwebservices-original.svg
summary:
  ja: Amazon が提供するシェア最大級のパブリッククラウド。EC2（仮想マシン）・S3（オブジェクトストレージ）・Lambda・RDS・DynamoDB など200以上のサービスを世界各地のリージョンで従量課金で使える。権限は IAM で管理し、操作は AWS CLI（aws コマンド）や CloudFormation・CDK・Terraform などの IaC で行う。
  en: Amazon's cloud computing platform offering 200+ services.
useCases:
  - 仮想マシンやストレージなどのインフラを従量課金で使いたいとき
  - 世界各地のリージョンにサービスを展開したいとき
  - IAMで細かく権限を管理しながらクラウドを運用したいとき
links:
  website: https://aws.amazon.com/
  repo: https://github.com/aws/aws-cli
  docs: https://docs.aws.amazon.com/
sources:
  github: aws/aws-cli
  versionFrom: none
license: Proprietary
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
relations:
  pairs:
    - aws-cloudwatch
    - aws-x-ray
    - aws-step-functions
    - aws-secrets-manager
    - aws-parameter-store
    - aws-mcp-servers
    - terraform
---

### 認証

IAM Identity Center（SSO）のプロファイルを作ってログイン（推奨）

```sh
aws configure sso
aws sso login --profile my-sso
export AWS_PROFILE=my-sso
```

アクセスキーで設定（~/.aws/credentials に保存される）

```sh
aws configure
```

いま誰として操作しているかを確認

```sh
aws sts get-caller-identity
```

プロファイル・リージョンを一時的に指定

```sh
aws s3 ls --profile prod --region ap-northeast-1
```

### S3

バケット一覧・中身の一覧

```sh
aws s3 ls
aws s3 ls s3://my-bucket/path/ --recursive --human-readable
```

ファイルをアップロード / ダウンロード

```sh
aws s3 cp ./report.pdf s3://my-bucket/reports/
aws s3 cp s3://my-bucket/reports/report.pdf .
```

ディレクトリを同期（--delete でローカルに無いファイルを削除）

```sh
aws s3 sync ./dist s3://my-bucket/ --delete
```

期限付きの共有 URL を発行（秒）

```sh
aws s3 presign s3://my-bucket/reports/report.pdf --expires-in 3600
```

### 出力の絞り込み

JMESPath（--query）で必要な項目だけ表にする

```sh
aws ec2 describe-instances \
  --query 'Reservations[].Instances[].[InstanceId,State.Name,InstanceType]' \
  --output table
```

CloudWatch Logs をリアルタイムで追う

```sh
aws logs tail /aws/lambda/my-func --follow
```
