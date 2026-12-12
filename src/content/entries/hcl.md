---
name:
  en: HCL
aliases:
  - HashiCorp Configuration Language
  - HCL2
  - tf
  - tfvars
category:
  main: languages
  sub: language
tags:
  - oss
icon: si:hashicorp
summary:
  ja: HashiCorp が開発した設定言語で、ブロックと属性の宣言的な構文に、変数参照・関数・for 式などの式を組み合わせて書ける。Terraform・OpenTofu の .tf ファイルのほか、Packer・Nomad・Vault の設定に使われる。2026 年 4 月の Terraform 1.15 では、型を明示して変換する convert 関数や、変数・出力の非推奨化（deprecated）などが加わった。
  en: Declarative configuration language by HashiCorp, used by Terraform and OpenTofu.
useCases:
  - TerraformやOpenTofuでクラウドのインフラをコードで管理したいとき
  - PackerやNomadの設定を宣言的に書きたいとき
  - 変数や関数を使って環境ごとの設定を使い回したいとき
links:
  repo: https://github.com/hashicorp/hcl
  docs: https://developer.hashicorp.com/terraform/language/syntax/configuration
sources:
  github: hashicorp/hcl
platforms:
  - linux
  - macos
  - windows
languages:
  - hcl
relations:
  pairs:
    - terraform
    - opentofu
    - tflint
    - vault
---

### 書式とチェック

書式をそろえる・構文と型をチェックする

```sh
terraform fmt -recursive
terraform validate
tflint --recursive
```

### 式を対話的に試す

terraform console で関数や for 式を評価する

```sh
terraform console
# > cidrsubnet("10.0.0.0/16", 8, 1)
# "10.0.1.0/24"
echo 'jsonencode({ a = [1, 2] })' | terraform console
```

### 変数の渡し方

コマンドライン・ファイル・環境変数で値を渡す

```sh
terraform plan -var='env=prod' -var-file=prod.tfvars
TF_VAR_env=prod terraform plan
```

テストファイル（*.tftest.hcl）を実行する

```sh
terraform test
```
