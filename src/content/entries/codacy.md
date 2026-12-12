---
name:
  en: Codacy
category:
  main: devtools
  sub: lint-format
tags:
  - saas
  - freemium
  - cli
icon: si:codacy
summary:
  ja: コード品質・セキュリティを自動レビューするSaaS。ESLint・PMD・Semgrepなどの既存ツールを内部でまとめて実行し、プルリクエストへの指摘、カバレッジ・重複・複雑度の推移、品質ゲートを提供する。OSSや小規模チーム向けの無料プランがある。
  en: Automated code review and code quality platform.
useCases:
  - 複数の Linter の結果を PR ごとにまとめて確認したいとき
  - カバレッジや重複・複雑度の推移をダッシュボードで追いたいとき
  - 品質ゲートで基準を下回る PR のマージを防ぎたいとき
links:
  website: https://www.codacy.com/
  repo: https://github.com/codacy/codacy-cli-v2
  docs: https://docs.codacy.com/
sources:
  github: codacy/codacy-cli-v2
  versionFrom: none
platforms:
  - web
  - linux
  - macos
languages:
  - go
relations:
  alternatives:
    - coderabbit
---

### 基本の流れ

1. GitHub / GitLab / Bitbucket のアカウントでサインインし、リポジトリを追加する
2. プルリクエストごとに自動で解析され、指摘がコメントとステータスチェックで届く

### 除外設定（.codacy.yml）

```yaml
---
engines:
  eslint:
    exclude_paths:
      - "dist/**"
exclude_paths:
  - "tests/**"
  - "**/*.min.js"
```

### ローカルで解析（Codacy CLI v2）

```sh
codacy-cli init
codacy-cli install
codacy-cli analyze --tool eslint
```
