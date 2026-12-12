---
name:
  en: GitGuardian
aliases:
  - ggshield
category:
  main: security
  sub: vuln-scan
tags:
  - saas
  - freemium
  - cli
summary:
  ja: Git リポジトリ・CI・Slack などに漏れたシークレットを検出する SaaS。公開 GitHub 全体の監視や、500 種以上の検出器と有効性チェック、インシデント管理を備える。CLI の ggshield（MIT）でローカル・pre-commit・CI からスキャンでき、API キーで GitGuardian の検出エンジンを呼び出す。小規模チーム向けの無料枠あり。
  en: Secrets detection and remediation platform; ggshield is its CLI.
useCases:
  - 社内のリポジトリや Slack に漏れたシークレットを継続監視したいとき
  - 公開 GitHub 上に自社の鍵が漏れていないか監視したいとき
  - 検出したシークレットの対応をインシデントとして管理したいとき
links:
  website: https://www.gitguardian.com/
  repo: https://github.com/GitGuardian/ggshield
  docs: https://docs.gitguardian.com/ggshield-docs/getting-started
sources:
  github: GitGuardian/ggshield
  pypi: ggshield
license: MIT (ggshield)
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
relations:
  alternatives:
    - gitleaks
    - trufflehog
  pairs:
    - pre-commit
    - github-actions
security:
  caution: false
---

### ログインしてスキャン

```sh
pipx install ggshield
ggshield auth login
ggshield secret scan path -r .
ggshield secret scan repo .
ggshield secret scan docker my-image:latest
```

### フックに組み込む

```sh
ggshield install --mode local    # このリポジトリの pre-commit フック
ggshield install --mode global   # 全リポジトリ
```

```yaml
repos:
  - repo: https://github.com/gitguardian/ggshield
    rev: v1.57.0
    hooks:
      - id: ggshield
        language_version: python3
        stages: [pre-commit]
```
