---
name:
  en: Terraform
category:
  main: infra
  sub: iac
tags:
  - cli
icon: devicon:terraform/terraform-original.svg
summary:
  ja: HashiCorp製のIaCツール。HCLでクラウド等のリソースを宣言し、plan/applyで差分を適用する。BSLライセンスで、OSSフォークにOpenTofuがある。
  en: Infrastructure as code tool by HashiCorp.
useCases:
  - AWSなどのクラウドリソースをコードで管理したいとき
  - インフラ変更の影響をplanで確認してから適用したいとき
  - 複数のクラウドやSaaSの設定を同じ書き方で管理したいとき
links:
  website: https://www.terraform.io/
  repo: https://github.com/hashicorp/terraform
  docs: https://developer.hashicorp.com/terraform/docs
sources:
  github: hashicorp/terraform
platforms:
  - linux
  - macos
  - windows
languages:
  - hcl
  - go
---

### 基本の流れ

初期化（プロバイダ取得）

```sh
terraform init
```

差分を確認

```sh
terraform plan -out tfplan
```

適用

```sh
terraform apply tfplan
```

整形と検証

```sh
terraform fmt -recursive
terraform validate
```

state の確認

```sh
terraform state list
```
