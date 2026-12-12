---
name:
  en: SOPS
aliases:
  - sops
  - Secrets OPerationS
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - cli
summary:
  ja: YAML・JSON・ENV・INI ファイルの「値だけ」を暗号化してキーは平文のまま残すツール。age・PGP・AWS KMS・GCP KMS・Azure Key Vault に対応し、暗号化した設定を Git で差分管理できる。Mozilla 発で現在は CNCF プロジェクト（getsops）。MPL-2.0。
  en: Simple and flexible tool for managing secrets.
useCases:
  - YAML や JSON の設定ファイルを値だけ暗号化して Git で管理したいとき
  - 暗号化したままキーの差分をレビューしたいとき
  - AWS KMS や age など既存の鍵でファイルを暗号化したいとき
links:
  website: https://getsops.io/
  repo: https://github.com/getsops/sops
  docs: https://getsops.io/docs/
sources:
  github: getsops/sops
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  pairs:
    - kubernetes
    - terraform
security:
  caution: false
---

### 暗号化ルール（.sops.yaml）

パスに応じて使う鍵を決める

```yaml
creation_rules:
  - path_regex: secrets/.*\.yaml$
    age: age1xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 暗号化・復号・編集

```sh
sops encrypt secrets/app.yaml > secrets/app.enc.yaml
sops decrypt secrets/app.enc.yaml
sops edit secrets/app.enc.yaml
```

age の秘密鍵の場所を指定

```sh
export SOPS_AGE_KEY_FILE=~/.config/sops/age/keys.txt
```

### 環境変数として渡して実行

```sh
sops exec-env secrets/app.enc.yaml 'npm start'
```
