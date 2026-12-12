---
name:
  en: Pulumi ESC
aliases:
  - ESC
  - Environments, Secrets, and Configuration
  - pulumi env
category:
  main: security
  sub: secret-injection
tags:
  - saas
  - freemium
  - cli
icon: devicon:pulumi/pulumi-original.svg
summary:
  ja: Pulumi Cloud のシークレット・設定管理サービス（Environments, Secrets, and Configuration）。環境を YAML で定義して合成・継承でき、AWS・Azure・GCP への OIDC ログインで短命な認証情報を発行したり、Vault・AWS Secrets Manager・1Password などから値を取り込んだりできる。Pulumi の IaC と併用しなくても pulumi env run で任意のコマンドに注入できる。CLI は Pulumi CLI に統合され、単体の esc CLI は v0.26 で更新終了。CLI と評価エンジンは Apache-2.0、サービス本体はプロプライエタリ（無料枠あり）。
  en: Centralized secrets management and orchestration by Pulumi.
useCases:
  - クラウドの短命な認証情報を OIDC で発行して使いたいとき
  - 環境ごとの設定を YAML で継承・合成して管理したいとき
  - 複数のシークレットストアの値をまとめてコマンドに注入したいとき
links:
  website: https://www.pulumi.com/product/esc/
  repo: https://github.com/pulumi/esc
  docs: https://www.pulumi.com/docs/esc/
license: Apache-2.0 (CLI)
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - go
  - yaml
relations:
  alternatives:
    - doppler
    - infisical
  pairs:
    - aws-secrets-manager
security:
  caution: false
---

### 環境を作って注入

```sh
curl -fsSL https://get.pulumi.com/ | sh
pulumi login
pulumi env init myorg/myproject/dev
pulumi env edit myorg/myproject/dev
pulumi env run myorg/myproject/dev -- aws s3 ls
pulumi env open myorg/myproject/dev
```

### 環境の定義（YAML）

AWS へ OIDC でログインし、短命な認証情報とシークレットを環境変数にする

```yaml
values:
  aws:
    login:
      fn::open::aws-login:
        oidc:
          roleArn: arn:aws:iam::123456789012:role/esc-oidc
          sessionName: pulumi-environments-session
  dbPassword:
    fn::secret: s3cr3t
  environmentVariables:
    AWS_ACCESS_KEY_ID: ${aws.login.accessKeyId}
    AWS_SECRET_ACCESS_KEY: ${aws.login.secretAccessKey}
    AWS_SESSION_TOKEN: ${aws.login.sessionToken}
    DB_PASSWORD: ${dbPassword}
```
