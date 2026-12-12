---
name:
  en: CodeRabbit
category:
  main: devtools
  sub: lint-format
tags:
  - saas
  - freemium
  - cli
icon: si:coderabbit
summary:
  ja: AIによるプルリクエストの自動コードレビューSaaS。GitHub・GitLab・Azure DevOps・Bitbucketと連携し、変更の要約・行単位の指摘・修正提案を投稿し、Linterや静的解析の結果も取り込む。CLI・IDE拡張でコミット前のレビューもできる。OSSのパブリックリポジトリは無料。
  en: AI-powered code reviews for pull requests, IDEs and CLI.
useCases:
  - PR に AI の自動レビューコメントを付けたいとき
  - 少人数のチームでレビュー待ちの時間を減らしたいとき
  - コミット前に CLI や IDE で AI レビューを受けたいとき
links:
  website: https://www.coderabbit.ai/
  docs: https://docs.coderabbit.ai/
license: Proprietary
platforms:
  - web
  - linux
  - macos
  - windows
relations:
  pairs:
    - github-actions
---

### 設定（.coderabbit.yaml）

```yaml
language: ja-JP
reviews:
  profile: chill
  high_level_summary: true
  auto_review:
    enabled: true
    drafts: false
```

### CLI でローカルの変更をレビュー

```sh
curl -fsSL https://cli.coderabbit.ai/install.sh | sh
coderabbit auth login
coderabbit review --uncommitted
```

### PR コメントでの操作

```text
@coderabbitai review
@coderabbitai summary
```
