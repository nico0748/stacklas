---
name:
  en: Renovate
aliases:
  - Renovate Bot
  - Mend Renovate
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
  - self-hosted
icon: si:renovate
summary:
  ja: 依存関係の更新PRを自動作成するボット。npm・PyPI・Docker・GitHub Actions・Terraformなど多数のエコシステムとGitHub/GitLab/Bitbucketなど複数のプラットフォームに対応し、グルーピングや自動マージを細かく設定できる。Mend社のGitHub Appで手軽に使えるほか、セルフホストも可能。ライセンスはAGPL-3.0。
  en: Automated dependency updates. Multi-platform and multi-language.
useCases:
  - Dockerイメージなど多数のエコシステムの依存更新PRを自動で作りたいとき
  - GitLabやBitbucketのリポジトリで依存更新を自動化したいとき
  - 依存更新PRのグループ化や自動マージを細かく制御したいとき
links:
  website: https://docs.renovatebot.com/
  repo: https://github.com/renovatebot/renovate
sources:
  github: renovatebot/renovate
  npm: renovate
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  alternatives:
    - dependabot
  pairs:
    - github-actions
---

### 設定（renovate.json）

推奨プリセット + devDependencies のマイナー・パッチを自動マージ

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["config:recommended"],
  "schedule": ["before 9am on monday"],
  "packageRules": [
    {
      "matchDepTypes": ["devDependencies"],
      "matchUpdateTypes": ["minor", "patch"],
      "automerge": true
    }
  ]
}
```

### 設定の検証

```sh
npx --package renovate -- renovate-config-validator
```

### セルフホストで実行

```sh
RENOVATE_TOKEN=xxx npx renovate --platform=github owner/repo
```
