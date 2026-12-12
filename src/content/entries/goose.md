---
name:
  en: goose
aliases:
  - Goose
  - codename goose
  - block/goose
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - cli
  - gui
summary:
  ja: Block（旧Square）発のオープンソースAIエージェント（Rust製、Apache-2.0）。コーディングに限らず調査・自動化にも使える汎用エージェントで、デスクトップアプリとCLIがあり、85以上のLLMプロバイダやローカルモデルを使え、MCPサーバーを「拡張」として追加できる。手順を共有できるレシピ、Agent Client Protocol（goose acp）にも対応。2025年12月にAgentic AI Foundation（AAIF）の創設プロジェクトとなり、2026年4月にリポジトリが aaif-goose へ移った。
  en: An open source, extensible AI agent that goes beyond code suggestions.
useCases:
  - コーディング以外の調査や自動化もこなす汎用AIエージェントを使いたいとき
  - MCPサーバーを拡張として追加してエージェントの能力を広げたいとき
  - 作業手順をレシピとしてチームで共有したいとき
links:
  website: https://goose-docs.ai/
  repo: https://github.com/aaif-goose/goose
  docs: https://goose-docs.ai/docs/quickstart
sources:
  github: aaif-goose/goose
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
  - typescript
relations:
  alternatives:
    - claude-code
    - opencode
  pairs:
    - mcp
    - agent-client-protocol
---

### CLI のインストールと設定

```sh
curl -fsSL https://github.com/aaif-goose/goose/releases/download/stable/download_cli.sh | bash
goose configure
```

### 使い方

対話セッションを開始

```sh
goose session
```

指示を渡して非対話で実行

```sh
goose run -t "テストを実行して失敗を直して"
```

ACP エージェントとして起動（エディタや自作アプリから使う）

```sh
goose acp
```
