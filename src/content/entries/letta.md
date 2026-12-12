---
name:
  en: Letta
aliases:
  - MemGPT
  - letta-code
  - "@letta-ai/letta-code"
  - Letta Code
category:
  main: ai
  sub: framework
tags:
  - oss
  - cli
  - freemium
summary:
  ja: MemGPT論文から生まれた、記憶を持ち学習し続けるステートフルエージェントの基盤。現在の本体は Letta Code（letta-ai/letta-code）で、git管理のメモリ（MemFS）・スキル・サブエージェント・チャネル連携を備えたCLI・App Server・TypeScript用Agent SDKを提供する。旧Letta V1 APIサーバー（letta-ai/letta）は退役しarchiveブランチに残る。Apache-2.0。
  en: "Letta Code: stateful agents in your terminal."
links:
  website: https://www.letta.com/
  repo: https://github.com/letta-ai/letta-code
  docs: https://docs.letta.com/
sources:
  github: letta-ai/letta-code
  npm: "@letta-ai/letta-code"
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - python
relations:
  alternatives:
    - langgraph
---

### インストール

npm（または uv tool install letta / pipx install letta。Node.js 同梱）

```sh
npm install -g @letta-ai/letta-code
```

### 起動

プロジェクトディレクトリで対話 UI を起動 / チュートリアル用エージェント

```sh
letta
letta --new-agent --personality tutorial
```

保存先（Letta Cloud / ローカル）を選び直す

```sh
letta setup
letta backend local
```

### App Server

ローカル・セルフホストのエージェント用サーバー

```sh
letta server
```
