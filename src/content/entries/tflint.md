---
name:
  en: TFLint
aliases:
  - tflint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:terraform/terraform-original.svg
summary:
  ja: Terraform向けのプラグイン型Linter。AWS・Azure・Google Cloud用のルールセットで、存在しないインスタンスタイプなどterraform validateでは見つからない誤りや非推奨構文を検出する。大部分はMPL-2.0だが一部ファイルがBUSL-1.1のため、配布バイナリは両方に従う。
  en: A pluggable Terraform linter.
useCases:
  - 存在しないインスタンスタイプなどTerraformの誤りをapply前に見つけたいとき
  - terraform validateでは拾えないプロバイダ固有のミスを検出したいとき
  - TerraformコードのレビューをCIで自動化したいとき
links:
  repo: https://github.com/terraform-linters/tflint
  docs: https://github.com/terraform-linters/tflint/tree/master/docs
license: MPL-2.0（一部 BUSL-1.1）
sources:
  github: terraform-linters/tflint
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - hcl
relations:
  pairs:
    - terraform
    - opentofu
---

### よく使うコマンド

インストール（macOS）

```sh
brew install tflint
```

設定にあるプラグインをダウンロード

```sh
tflint --init
```

カレントディレクトリを検査

```sh
tflint
```

サブディレクトリのモジュールもまとめて検査

```sh
tflint --recursive
```

### 設定（.tflint.hcl）

```hcl
plugin "aws" {
  enabled = true
  version = "0.50.0"
  source  = "github.com/terraform-linters/tflint-ruleset-aws"
}
```
