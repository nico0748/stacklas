---
name:
  en: actionlint
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:githubactions/githubactions-original.svg
summary:
  ja: GitHub Actionsのワークフローファイルの静的チェッカー。構文・式の型・存在しないアクションの入力・runner ラベルの誤りなどを検出し、run ステップのスクリプトもShellCheckで検査する。日本の開発者（rhysd）製のGo製ツール。
  en: Static checker for GitHub Actions workflow files.
useCases:
  - GitHub Actions のワークフローの誤りを push 前に見つけたいとき
  - run ステップのシェルスクリプトもまとめて検査したいとき
  - CI で Actions の YAML をレビュー前に自動チェックしたいとき
links:
  website: https://rhysd.github.io/actionlint/
  repo: https://github.com/rhysd/actionlint
  docs: https://github.com/rhysd/actionlint/blob/main/docs/usage.md
sources:
  github: rhysd/actionlint
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - yaml
relations:
  pairs:
    - github-actions
    - shellcheck
---

### よく使うコマンド

インストール

```sh
go install github.com/rhysd/actionlint/cmd/actionlint@latest
```

.github/workflows 以下をすべて検査

```sh
actionlint
```

特定のファイルだけ検査

```sh
actionlint .github/workflows/ci.yml
```

インストールせずに Docker で実行

```sh
docker run --rm -v "$(pwd):/repo" --workdir /repo rhysd/actionlint:latest -color
```
