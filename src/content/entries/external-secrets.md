---
name:
  en: External Secrets Operator
aliases:
  - ESO
  - external-secrets
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - server
summary:
  ja: AWS Secrets Manager・Google Secret Manager・Azure Key Vault・Vault・1Password・Infisical など外部のシークレットストアから値を取り出し、Kubernetes の Secret として同期する Operator。SecretStore と ExternalSecret のカスタムリソースで取得元と対応を宣言し、定期的に更新する。逆向きに書き込む PushSecret もある。CNCF プロジェクトで Apache-2.0。2025年8月にメンテナー不足でリリースを一時停止したが、体制を立て直して再開している。
  en: Reads secrets from external APIs and injects them as Kubernetes Secrets.
useCases:
  - クラウドの保管庫の値を Kubernetes の Secret に同期したいとき
  - シークレットの実体をクラスタ外の保管庫で管理したいとき
  - GitOps のマニフェストにシークレットの値を書かずに済ませたいとき
links:
  website: https://external-secrets.io/
  repo: https://github.com/external-secrets/external-secrets
  docs: https://external-secrets.io/latest/
sources:
  github: external-secrets/external-secrets
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
languages:
  - go
  - yaml
relations:
  depends:
    - kubernetes
  pairs:
    - aws-secrets-manager
    - vault
    - helm
security:
  caution: false
---

### Helm でインストール

```sh
helm repo add external-secrets https://charts.external-secrets.io
helm install external-secrets external-secrets/external-secrets \
  -n external-secrets --create-namespace
```

### 取得元と同期対象を宣言

AWS Secrets Manager の myapp/db の password を Secret db-credentials に入れる

```yaml
apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: aws-store
spec:
  provider:
    aws:
      service: SecretsManager
      region: ap-northeast-1
      auth:
        jwt:
          serviceAccountRef:
            name: eso-sa
---
apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: db-credentials
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: aws-store
    kind: SecretStore
  target:
    name: db-credentials
  data:
    - secretKey: password
      remoteRef:
        key: myapp/db
        property: password
```
