---
name:
  en: GitHub Actions
category:
  main: infra
  sub: cicd
tags:
  - saas
  - freemium
icon: devicon:githubactions/githubactions-original.svg
summary:
  ja: GitHubに組み込まれたCI/CDサービス。リポジトリ内のYAMLワークフローで、テスト・ビルド・デプロイ・定期実行を自動化する。このサイトの自動更新にも使用。
  en: CI/CD built into GitHub.
useCases:
  - プッシュやプルリクエストのたびにテストを自動実行したいとき
  - GitHubのリポジトリから本番環境へ自動デプロイしたいとき
  - 定期的なスクリプト実行をGitHub上でスケジュールしたいとき
links:
  website: https://github.com/features/actions
  docs: https://docs.github.com/actions
license: Proprietary (SaaS)
platforms:
  - linux
  - macos
  - windows
languages:
  - yaml
relations:
  pairs:
    - docker
---

### ワークフローの雛形

.github/workflows/ci.yml

```yaml
name: CI
on:
  push: { branches: [main] }
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm test
```

定期実行（毎日 03:00 JST = 18:00 UTC）

```yaml
on:
  schedule:
    - cron: "0 18 * * *"
```

### gh CLI

ワークフロー実行状況を見る

```sh
gh run list
gh run watch
```
