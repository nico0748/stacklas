---
name:
  en: OpenTofu
aliases:
  - tofu
category:
  main: infra
  sub: iac
tags:
  - oss
  - cli
icon: si:opentofu
summary:
  ja: Terraformのライセンス変更を受けてLinux Foundation傘下で開発されているOSSフォーク。Terraformとほぼ互換のCLI（tofu）。
  en: Open source fork of Terraform.
useCases:
  - OSSライセンスのIaCツールでクラウドを管理したいとき
  - 既存のTerraformコードをほぼそのまま移行したいとき
  - コミュニティ主導で開発されるIaCツールを採用したいとき
links:
  website: https://opentofu.org/
  repo: https://github.com/opentofu/opentofu
  docs: https://opentofu.org/docs/
sources:
  github: opentofu/opentofu
platforms:
  - linux
  - macos
  - windows
languages:
  - hcl
  - go
relations:
  alternatives:
    - terraform
---

### よく使うコマンド

Terraform と同じ流れ

```sh
tofu init
tofu plan
tofu apply
```
