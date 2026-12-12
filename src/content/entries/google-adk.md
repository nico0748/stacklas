---
name:
  en: Agent Development Kit
aliases:
  - Google ADK
  - ADK
  - google-adk
  - adk-python
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - cli
summary:
  ja: Google製のコードファーストなエージェント開発キット。Agent と Workflow（グラフ）でマルチエージェントを組み、開発用Web UI・評価・Cloud Run/Vertex AIへのデプロイまでCLIで扱える。Gemini向けに最適化されているがモデル非依存。Python・Java・Go・TypeScript版がある。Apache-2.0。
  en: An open-source, code-first toolkit for building, evaluating, and deploying AI agents.
useCases:
  - Geminiを使うエージェントをコードで組んでCloud Runへデプロイしたいとき
  - 開発用Web UIでマルチエージェントの動作を確認・評価したいとき
  - JavaやGoでもエージェントを作りたいとき
links:
  website: https://google.github.io/adk-docs/
  repo: https://github.com/google/adk-python
sources:
  github: google/adk-python
  pypi: google-adk
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - java
  - go
  - typescript
relations:
  alternatives:
    - openai-agents-sdk
    - claude-agent-sdk
    - langgraph
  pairs:
    - mcp
---

### インストール

```sh
pip install google-adk
```

### エージェント定義

`my_agent/agent.py` に `root_agent` を置く

```python
from google.adk import Agent

root_agent = Agent(
    name="greeting_agent",
    model="gemini-3.5-flash",
    instruction="You are a helpful assistant. Greet the user warmly.",
)
```

### 実行

対話 CLI / 開発用 Web UI

```sh
adk run path/to/my_agent
adk web path/to/agents_dir
```

デプロイ

```sh
adk deploy cloud_run --with_ui path/to/my_agent
```
