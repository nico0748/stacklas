---
name:
  en: Devin
aliases:
  - Devin AI
  - Cognition
category:
  main: ai
  sub: coding-agent
tags:
  - saas
  - paid
summary:
  ja: Cognition AI の自律型AIソフトウェアエンジニア（SaaS）。クラウド上の専用環境（シェル・エディタ・ブラウザ）で、チケットやSlackでの依頼から調査・実装・テストを進めてPRを作り、複数セッションを並列に動かせる。GitHub・GitLab・Slack・Linear・Jiraと連携し、リポジトリを解説するDeepWikiも提供。CognitionはWindsurfを2025年7月に買収し、エディタ側からDevinにタスクを任せる連携もある。従量課金の有料サービス。
  en: The AI software engineer.
useCases:
  - SlackやJiraのチケットから実装とPR作成までAIに任せたいとき
  - クラウド上で複数のタスクを並列にAIエンジニアへ割り振りたいとき
  - DeepWikiで知らないリポジトリの構造を把握したいとき
links:
  website: https://devin.ai/
  docs: https://docs.devin.ai/
license: Proprietary (SaaS)
platforms:
  - web
relations:
  alternatives:
    - openhands
    - openai-codex
    - github-copilot
---

### 依頼の仕方

Slack でメンションしてタスクを渡す

```text
@Devin このリポジトリの依存パッケージを更新して、テストが通ったら PR を作って
```

### API でセッションを作成

```sh
curl -X POST https://api.devin.ai/v1/sessions \
  -H "Authorization: Bearer $DEVIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Fix the failing CI in org/repo and open a PR"}'
```
