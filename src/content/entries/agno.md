---
name:
  en: Agno
aliases:
  - agno
  - phidata
  - AgentOS
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - library
summary:
  ja: Python製のエージェントフレームワーク兼運用基盤（旧phidata）。エージェント・チーム・ワークフロー、メモリ・ナレッジ（RAG）、ツール・MCP連携を備え、AgentOSでエージェントをAPI／MCPサーバーとして常駐化できる。管理UI（os.agno.com）はホスト型。既定で匿名テレメトリを送る（AGNO_TELEMETRY=false で無効化）。Apache-2.0。
  en: The programming language for agentic software.
useCases:
  - メモリやRAG付きのPythonエージェントを手早く作りたいとき
  - 作ったエージェントをAgentOSでAPIやMCPサーバーとして常駐させたいとき
  - 複数エージェントのチームやワークフローを組みたいとき
links:
  website: https://agno.com/
  repo: https://github.com/agno-agi/agno
  docs: https://docs.agno.com/
sources:
  github: agno-agi/agno
  pypi: agno
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - crewai
    - langgraph
    - pydantic-ai
  pairs:
    - mcp
---

### インストール

モデルプロバイダの SDK も一緒に入れる

```sh
pip install agno openai
export OPENAI_API_KEY="sk-..."
```

### 最小のエージェント

```python
from agno.agent import Agent
from agno.models.openai import OpenAIResponses

agent = Agent(
    name="Quickstart Agent",
    model=OpenAIResponses(id="gpt-5.2"),
)
agent.print_response("Say hello and introduce yourself in one sentence.", stream=True)
```

### テレメトリを無効化

```sh
export AGNO_TELEMETRY=false
```
