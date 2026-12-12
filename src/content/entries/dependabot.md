---
name:
  en: Dependabot
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - saas
icon: si:dependabot
summary:
  ja: GitHubに組み込まれた依存関係の自動更新機能。脆弱性のある依存を直すセキュリティアップデートと、.github/dependabot.ymlで設定するバージョンアップデートのPRを自動で作る。更新ロジック本体（dependabot-core）はMITライセンスで公開されている。
  en: Automated dependency updates built into GitHub.
useCases:
  - GitHubリポジトリの脆弱な依存関係を自動で修正したいとき
  - 依存ライブラリのバージョンアップPRを定期的に受け取りたいとき
  - 追加サービスなしでGitHub標準の機能だけで依存更新を回したいとき
links:
  repo: https://github.com/dependabot/dependabot-core
  docs: https://docs.github.com/en/code-security/dependabot
sources:
  github: dependabot/dependabot-core
platforms:
  - web
languages:
  - ruby
relations:
  pairs:
    - github-actions
---

### 設定（.github/dependabot.yml）

npm と GitHub Actions を毎週更新し、npm のマイナー・パッチは1つのPRにまとめる

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    groups:
      minor-and-patch:
        update-types: ["minor", "patch"]
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
```

### セキュリティアップデートを有効化

リポジトリの Settings → Advanced Security（Code security）で「Dependabot alerts」と「Dependabot security updates」を有効にする。

### PR の操作

Dependabot の PR にコメントしてコマンドを実行

```text
@dependabot rebase
@dependabot ignore this major version
```
