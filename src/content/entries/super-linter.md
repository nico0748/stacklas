---
name:
  en: Super-Linter
aliases:
  - super-linter
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:githubactions/githubactions-original.svg
summary:
  ja: 多数の言語・形式のLinterやフォーマッタを1つのコンテナにまとめ、GitHub Actionsからそのまま実行できるツール。変更ファイルだけを検査してステータスチェックやPRコメントで報告する。元はGitHub社のgithub/super-linterで、現在は独立したsuper-linter/super-linterとして開発されている。MITライセンス。
  en: Combination of multiple linters to run as a GitHub Action or standalone.
links:
  repo: https://github.com/super-linter/super-linter
  docs: https://github.com/super-linter/super-linter#readme
sources:
  github: super-linter/super-linter
platforms:
  - linux
languages:
  - shell
relations:
  depends:
    - docker
  pairs:
    - github-actions
  alternatives:
    - megalinter
---

### GitHub Actions（.github/workflows/lint.yml）

```yaml
name: Lint
on:
  pull_request:

permissions: {}

jobs:
  lint:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: read
      statuses: write
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: super-linter/super-linter@v9.0.0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          VALIDATE_ALL_CODEBASE: false
```

### ローカルで実行

```sh
docker run -e RUN_LOCAL=true -v "$(pwd)":/tmp/lint ghcr.io/super-linter/super-linter:latest
```
