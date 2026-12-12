---
name:
  en: fnox
category:
  main: security
  sub: secret-injection
tags:
  - oss
  - cli
summary:
  ja: mise の作者 jdx による Rust 製シークレット管理 CLI（2025年公開、活発に開発中）。fnox.toml に「どこにシークレットがあるか」を書き、age 等で暗号化した値や 1Password・Bitwarden・AWS/GCP/Azure の各シークレットストアから取得して環境変数として注入する。プロファイル、シェル連携、MCP サーバーにも対応。MIT。
  en: Encrypted or remote secret manager.
useCases:
  - 暗号化した値と外部ストアのシークレットを1つの設定ファイルで扱いたいとき
  - mise を使っている環境でシークレットも同じ流儀で管理したいとき
  - 1Password や AWS のシークレットを環境変数として注入したいとき
links:
  website: https://fnox.jdx.dev/
  repo: https://github.com/jdx/fnox
  docs: https://fnox.jdx.dev/cli/
sources:
  github: jdx/fnox
  crates: fnox
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  pairs:
    - mise
    - 1password-cli
    - aws-secrets-manager
  alternatives:
    - sops
security:
  caution: false
---

### セットアップ

mise で入れて、age 鍵を作りプロジェクトを初期化

```sh
mise use -g fnox age
age-keygen -o ~/.config/fnox/age.txt
fnox init --skip-wizard
```

### 設定（fnox.toml）

```toml
default_provider = "age"

[providers.age]
type = "age"
recipients = ["age1..."]

[providers.op]
type = "1password"
vault = "Engineering"

[secrets]
STRIPE_KEY = { provider = "op", value = "Stripe/secret-key" }
LOG_LEVEL = { default = "info" }
```

### シークレットの保存と実行

```sh
fnox set DATABASE_URL
fnox set API_TOKEN --generate
fnox check --all
fnox exec -- npm start
fnox exec --profile production -- ./deploy
```

### シェル連携

cd したときに自動で読み込む

```sh
eval "$(fnox activate zsh)"
```
