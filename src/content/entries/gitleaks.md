---
name:
  en: Gitleaks
category:
  main: security
  sub: vuln-scan
tags:
  - oss
  - cli
summary:
  ja: Git リポジトリやディレクトリから API キー・パスワード・トークンなどのハードコードされたシークレットを検出するスキャナー。正規表現ルールを TOML で拡張でき、pre-commit フックや GitHub Actions に組み込みやすい。MIT。
  en: Find secrets with Gitleaks.
useCases:
  - コミット前にハードコードされた API キーを検出したいとき
  - GitHub Actions でシークレット漏えいのチェックを自動化したいとき
  - 独自形式のトークンを TOML のルールで追加検出したいとき
links:
  website: https://gitleaks.io/
  repo: https://github.com/gitleaks/gitleaks
sources:
  github: gitleaks/gitleaks
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - trufflehog
  pairs:
    - pre-commit
    - github-actions
security:
  caution: false
---

### スキャン

Git 履歴全体 / 作業ディレクトリ

```sh
gitleaks git -v .
gitleaks dir -v path/to/dir
```

レポートを JSON で保存 / 既存の検出をベースラインとして除外

```sh
gitleaks git --report-path gitleaks-report.json
gitleaks git --baseline-path gitleaks-report.json --report-path findings.json
```

### pre-commit フック

```yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.30.1
    hooks:
      - id: gitleaks
```
