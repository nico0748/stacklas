---
name:
  en: GitHub Secret Protection
aliases:
  - GitHub secret scanning
  - push protection
category:
  main: security
  sub: vuln-scan
tags:
  - saas
  - freemium
icon: devicon:github/github-original.svg
summary:
  ja: GitHub のシークレットスキャン機能（旧 GitHub Advanced Security の一部を 2025 年に分離した製品）。リポジトリの全履歴・Issue・PR から 200 種以上のトークン形式を検出してアラートにし、push protection で漏えいを含むプッシュをブロックする。パートナー企業への自動通知で鍵の失効も促す。公開リポジトリでは無料、プライベートリポジトリは有料（Team/Enterprise のアドオン）。
  en: GitHub secret scanning and push protection to detect and block leaked credentials.
useCases:
  - GitHub に漏えいしたトークンを含むプッシュをブロックしたいとき
  - 追加ツールを入れずに GitHub 上でシークレットスキャンを有効にしたいとき
  - プライベートリポジトリの全履歴からシークレットを検出したいとき
links:
  docs: https://docs.github.com/en/code-security/concepts/secret-security/about-secret-security-with-github
platforms:
  - web
relations:
  alternatives:
    - gitguardian
    - gitleaks
  pairs:
    - github-actions
security:
  caution: false
---

### 除外パスの設定

`.github/secret_scanning.yml`

```yaml
paths-ignore:
  - "docs/examples/**"
  - "**/testdata/**"
```

### アラートを取得（gh CLI）

```sh
gh api repos/OWNER/REPO/secret-scanning/alerts
gh api repos/OWNER/REPO/secret-scanning/alerts --jq '.[] | {number, secret_type, state}'
gh api -X PATCH repos/OWNER/REPO/secret-scanning/alerts/1 -f state=resolved -f resolution=revoked
```
