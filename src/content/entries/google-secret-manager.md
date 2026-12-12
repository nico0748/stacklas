---
name:
  en: Google Cloud Secret Manager
aliases:
  - gcp secret manager
  - gcloud secrets
category:
  main: security
  sub: secret-vault
tags:
  - saas
  - paid
  - cli
icon: si:googlecloud
summary:
  ja: Google Cloud のマネージドなシークレット保管サービス。シークレットをバージョン管理し、IAM でアクセス制御、Cloud Run・GKE・Cloud Functions から環境変数やボリュームとして参照できる。従量課金（無料枠あり）。
  en: Store API keys, passwords, certificates, and other sensitive data.
useCases:
  - Cloud Run や GKE に環境変数やボリュームでシークレットを渡したいとき
  - Google Cloud 上のシークレットをバージョン管理したいとき
  - IAM でシークレットごとにアクセス権を絞りたいとき
links:
  website: https://cloud.google.com/security/products/secret-manager
  docs: https://cloud.google.com/secret-manager/docs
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

### 作成とバージョン追加（gcloud）

```sh
gcloud secrets create my-secret --replication-policy=automatic
echo -n "s3cr3t" | gcloud secrets versions add my-secret --data-file=-
```

### 取得

最新バージョンの値を表示

```sh
gcloud secrets versions access latest --secret=my-secret
```

### アクセス権の付与

サービスアカウントに読み取りを許可

```sh
gcloud secrets add-iam-policy-binding my-secret \
  --member=serviceAccount:app@my-project.iam.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor
```

### Cloud Run で環境変数として使う

```sh
gcloud run deploy my-app --image=IMAGE --update-secrets=API_KEY=my-secret:latest
```
