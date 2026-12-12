---
name:
  en: Agent2Agent Protocol (A2A)
aliases:
  - A2A
  - Agent2Agent
  - a2a-sdk
  - Agent Card
category:
  main: ai
  sub: protocol
tags:
  - oss
  - spec
summary:
  ja: 異なるフレームワーク・ベンダーのAIエージェント同士が、内部を公開せずに連携するためのオープンプロトコル。Googleが2025年に発表しLinux Foundationへ寄贈、v1.0は2026年3月、同年8月からAAIFのプロジェクト。Agent Cardで能力を発見し、JSON-RPC over HTTPでやり取りする。MCPとは補完関係。Apache-2.0。
  en: An open protocol enabling communication and interoperability between opaque agentic applications.
useCases:
  - 異なるフレームワークで作ったエージェント同士を連携させたいとき
  - 自社エージェントの能力をAgent Cardで外部に公開したいとき
  - 他社製エージェントに内部を見せずにタスクを依頼したいとき
links:
  website: https://a2a-protocol.org/
  repo: https://github.com/a2aproject/A2A
  docs: https://a2a-protocol.org/latest/specification/
sources:
  github: a2aproject/A2A
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - go
  - typescript
  - java
  - csharp
  - rust
relations:
  pairs:
    - mcp
    - google-adk
---

### SDK をインストール

```sh
pip install a2a-sdk                       # Python
npm install @a2a-js/sdk                   # JavaScript / TypeScript
go get github.com/a2aproject/a2a-go       # Go
dotnet add package A2A                    # .NET
cargo add a2a-lf                          # Rust
```

### Agent Card を確認する

A2A サーバーは既知の URL で自分の能力・エンドポイント・認証方式を公開する

```sh
curl https://agent.example.com/.well-known/agent-card.json
```

### サンプル

公式サンプル集（ADK・LangGraph などで作ったエージェントの A2A 化）

```sh
git clone https://github.com/a2aproject/a2a-samples
```
