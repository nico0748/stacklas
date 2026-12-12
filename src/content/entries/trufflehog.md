---
name:
  en: TruffleHog
category:
  main: security
  sub: vuln-scan
tags:
  - oss
  - cli
summary:
  ja: Git・GitHub・ファイルシステム・S3・Docker イメージなどから漏えいした認証情報を探すスキャナー。800 種以上の検出器を持ち、見つけたキーが実際に有効かを API で検証（verified）できる。Truffle Security 製で AGPL-3.0。
  en: Find, verify, and analyze leaked credentials.
useCases:
  - 漏えいした認証情報が実際に使えるか検証して優先度を付けたいとき
  - Git 以外の S3 や Docker イメージからもシークレットを探したいとき
  - 組織の GitHub 全体を横断してシークレットを洗い出したいとき
links:
  website: https://trufflesecurity.com/trufflehog
  repo: https://github.com/trufflesecurity/trufflehog
sources:
  github: trufflesecurity/trufflehog
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  pairs:
    - github-actions
security:
  caution: false
---

### Git リポジトリ

検証済みの結果だけ表示 / JSON 出力

```sh
trufflehog git https://github.com/trufflesecurity/test_keys --results=verified
trufflehog git file://. --results=verified,unknown --json
```

### GitHub 組織・ファイル・コンテナ

```sh
trufflehog github --org=my-org --results=verified
trufflehog filesystem path/to/dir
trufflehog docker --image myimage:latest --results=verified
```

### CI 向け（差分のみ・検出で失敗）

```sh
trufflehog git file://. --since-commit main --branch feature-1 --results=verified,unknown --fail
```
