---
name:
  en: Trivy
category:
  main: security
  sub: vuln-scan
tags:
  - oss
  - cli
icon: si:trivy
summary:
  ja: Aqua Security製の脆弱性・設定ミススキャナ。コンテナイメージ、ファイルシステム、Gitリポジトリ、IaC、Kubernetesをスキャンし、SBOMも生成できる。
  en: Scanner for vulnerabilities, misconfigurations and secrets.
useCases:
  - コンテナイメージの脆弱性を CI でスキャンしたいとき
  - Terraform や Kubernetes マニフェストの設定ミスを検出したいとき
  - 依存関係から SBOM を生成したいとき
links:
  website: https://trivy.dev/
  repo: https://github.com/aquasecurity/trivy
sources:
  github: aquasecurity/trivy
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  pairs:
    - docker
    - github-actions
security:
  caution: false
---

### よく使うコマンド

コンテナイメージをスキャン

```sh
trivy image python:3.12-slim
```

重大度で絞る / 見つかったら失敗

```sh
trivy image --severity HIGH,CRITICAL --exit-code 1 myapp:latest
```

カレントディレクトリ（依存・シークレット）

```sh
trivy fs .
```

IaC の設定ミス

```sh
trivy config ./terraform
```

SBOM（CycloneDX）を生成

```sh
trivy image --format cyclonedx -o sbom.json myapp:latest
```
