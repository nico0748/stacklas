---
name:
  en: reviewdog
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: 任意のLinterの出力を受け取り、差分に関係する指摘だけをGitHub・GitLabなどのプルリクエストにレビューコメントとして投稿するツール。errorformatやRDFormat（rdjson）で多数のLinter出力に対応し、言語別のGitHub Actions（action-eslintなど）も豊富。日本の開発者（haya14busa）発のGo製ツール。
  en: Automated code review tool integrated with any code analysis tools regardless of programming language.
links:
  repo: https://github.com/reviewdog/reviewdog
  docs: https://github.com/reviewdog/reviewdog#readme
sources:
  github: reviewdog/reviewdog
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  pairs:
    - github-actions
    - eslint
    - golangci-lint
---

### よく使うコマンド

ローカルで、ブランチとの差分に関係する指摘だけ表示

```sh
golint ./... | reviewdog -f=golint -diff="git diff FETCH_HEAD"
```

ESLint の結果を PR のレビューコメントとして投稿（REVIEWDOG_GITHUB_API_TOKEN が必要）

```sh
eslint -f rdjson . | reviewdog -f=rdjson -reporter=github-pr-review
```

### GitHub Actions

```yaml
- uses: reviewdog/action-setup@v1
- run: eslint -f rdjson . | reviewdog -f=rdjson -reporter=github-pr-review -filter-mode=added
  env:
    REVIEWDOG_GITHUB_API_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```
