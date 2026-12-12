---
name:
  en: Betterleaks
category:
  main: security
  sub: vuln-scan
tags:
  - oss
  - cli
summary:
  ja: Gitleaks の原作者が 2026 年に始めた後継のシークレットスキャナー。Gitleaks 譲りの正規表現ルールに、Expr による柔軟な除外フィルタ、BPE トークン化による誤検知の削減、検出した認証情報が実際に有効かの検証を加え、GitHub・GitLab・Hugging Face・S3・コンテナイメージも直接スキャンできる。Aikido Security が開発を支援し、Homebrew や Fedora で配布される。MIT。
  en: A better secrets scanner built for configurability and speed, from the creator of Gitleaks.
useCases:
  - Gitleaks の書き方を活かしつつ誤検知を減らしてシークレットを探したいとき
  - 見つかった認証情報が実際に有効かを確かめたいとき
  - コンテナイメージや S3 も含めて漏えいを調べたいとき
links:
  repo: https://github.com/betterleaks/betterleaks
sources:
  github: betterleaks/betterleaks
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - gitleaks
    - trufflehog
  pairs:
    - pre-commit
security:
  caution: false
---

### インストールとスキャン（v2。安定版の前は brew が v1 のことがある）

```sh
brew install betterleaks
betterleaks fs path/to/dir     # ファイルシステム
betterleaks git .              # Git 履歴
betterleaks git . -v           # 検出したキーが有効かも検証
betterleaks git . -a           # 検証に加えて権限・ID も解析
```

### リモートを直接スキャン

```sh
betterleaks https://github.com/OWNER/REPO
betterleaks github https://github.com/ORG
betterleaks gitlab https://gitlab.com/mygroup/myproject
```

既知のトークンが今も有効かだけを確認

```sh
printf '%s\n' "$GITHUB_TOKEN" | betterleaks validate --rule-id github-pat --simple
```
