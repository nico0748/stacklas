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
  ja: 任意のLinterの出力から差分に関係する指摘だけを抜き出し、GitHub・GitLabなどのプルリクエストにレビューコメントとして投稿するGo製ツール。errorformatやrdjsonで多様な出力形式に対応し、言語別のGitHub Actions（action-eslintなど）も豊富。日本の開発者haya14busa氏が開発。
  en: Automated code review tool integrated with any code analysis tools regardless of programming language.
useCases:
  - Linter の指摘を PR のレビューコメントとして投稿したいとき
  - 既存コードの警告は無視して差分の指摘だけを見たいとき
  - GitHub Actions で言語別の Linter 結果を PR に表示したいとき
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
    - staticcheck
---

### よく使うコマンド

ローカルで、ブランチとの差分に関係する指摘だけ表示

```sh
staticcheck ./... | reviewdog -f=staticcheck -diff="git diff FETCH_HEAD"
```

ESLint の結果を PR のレビューコメントとして投稿（eslint-formatter-rdjson と REVIEWDOG_GITHUB_API_TOKEN が必要）

```sh
npm install --save-dev eslint-formatter-rdjson
eslint -f rdjson . | reviewdog -f=rdjson -reporter=github-pr-review
```

### GitHub Actions

```yaml
- uses: reviewdog/action-setup@v1
- run: eslint -f rdjson . | reviewdog -f=rdjson -reporter=github-pr-review -filter-mode=added
  env:
    REVIEWDOG_GITHUB_API_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```
