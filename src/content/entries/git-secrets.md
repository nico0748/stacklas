---
name:
  en: git-secrets
category:
  main: security
  sub: vuln-scan
tags:
  - oss
  - cli
summary:
  ja: AWS Labs が公開している、コミットやコミットメッセージにパスワードや AWS 認証情報が含まれていないかを正規表現で検査する Git 拡張。git secrets --install で commit-msg・pre-commit・prepare-commit-msg フックを入れ、AWS 用パターンは --register-aws で登録する。シェルスクリプト製で手軽だが、最終リリース（1.3.0）は 2019 年と更新が止まっており、新規導入なら Gitleaks などが有力。Apache-2.0。
  en: Prevents you from committing secrets and credentials into git repositories.
useCases:
  - AWS の認証情報をうっかりコミットするのを防ぎたいとき
  - Git フックだけで手軽にシークレットの検査を入れたいとき
  - 社内独自のパターンを正規表現で禁止したいとき
links:
  repo: https://github.com/awslabs/git-secrets
platforms:
  - linux
  - macos
  - windows
languages:
  - shell
relations:
  depends:
    - git
  alternatives:
    - gitleaks
    - detect-secrets
security:
  caution: false
---

### リポジトリに導入

```sh
brew install git-secrets
cd my-repo
git secrets --install
git secrets --register-aws
```

### パターン追加とスキャン

```sh
git secrets --add 'password\s*=\s*.+'
git secrets --add --allowed 'example\.com'
git secrets --list
git secrets --scan
git secrets --scan-history
```

新規クローンにも自動で入れる

```sh
git secrets --register-aws --global
git secrets --install ~/.git-templates/git-secrets
git config --global init.templateDir ~/.git-templates/git-secrets
```
