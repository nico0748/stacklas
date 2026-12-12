---
name:
  en: Sealed Secrets
aliases:
  - kubeseal
  - Bitnami Sealed Secrets
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - cli
summary:
  ja: Kubernetes の Secret をクラスタの公開鍵で暗号化した SealedSecret リソースに変換し、Git に安全にコミットできるようにする仕組み。復号できるのはクラスタ内のコントローラーだけなので、Argo CD・Flux などの GitOps と組み合わせやすい。kubeseal CLI とコントローラーからなる。bitnami-labs（Bitnami、現 Broadcom）で開発され Apache-2.0。
  en: A Kubernetes controller and tool for one-way encrypted Secrets.
useCases:
  - Kubernetes の Secret を暗号化して Git にコミットしたいとき
  - Argo CD や Flux の GitOps でシークレットも宣言的に管理したいとき
  - 外部のシークレットストアを使わずにクラスタ内で完結させたいとき
links:
  repo: https://github.com/bitnami-labs/sealed-secrets
sources:
  github: bitnami-labs/sealed-secrets
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  depends:
    - kubernetes
  alternatives:
    - sops
    - external-secrets
  pairs:
    - helm
security:
  caution: false
---

### コントローラーと CLI のインストール

```sh
helm repo add sealed-secrets https://bitnami-labs.github.io/sealed-secrets
helm install sealed-secrets -n kube-system \
  --set-string fullnameOverride=sealed-secrets-controller sealed-secrets/sealed-secrets
brew install kubeseal
```

### Secret を暗号化して適用

```sh
kubectl create secret generic db-credentials --dry-run=client \
  --from-literal=password=s3cr3t -o yaml | kubeseal -o yaml > sealed-db-credentials.yaml
kubectl apply -f sealed-db-credentials.yaml
```

### 公開鍵を取得してオフラインで暗号化

```sh
kubeseal --fetch-cert > pub-cert.pem
kubeseal --cert pub-cert.pem -o yaml < secret.yaml > sealed-secret.yaml
```
