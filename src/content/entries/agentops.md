---
name:
  en: AgentOps
aliases:
  - agentops
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - library
  - saas
  - self-hosted
summary:
  ja: AI エージェントの実行を記録・可視化する Python SDK とダッシュボード。LLM 呼び出しのコスト・ツール呼び出し・エージェント間のやり取りをセッション単位で再生でき、CrewAI・AG2（AutoGen）・OpenAI Agents SDK・LangChain などと少ないコードで連携する。SDK とアプリ本体は MIT で、クラウド版のほかセルフホストもできる。
  en: Python SDK for AI agent monitoring, LLM cost tracking, benchmarking, and more.
useCases:
  - AIエージェントの実行をセッション単位で再生して確認したいとき
  - CrewAIなどのエージェントのLLMコストとツール呼び出しを追いたいとき
  - エージェントの監視ダッシュボードをセルフホストしたいとき
links:
  website: https://www.agentops.ai/
  repo: https://github.com/AgentOps-AI/agentops
  docs: https://docs.agentops.ai/
sources:
  github: AgentOps-AI/agentops
  pypi: agentops
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
relations:
  pairs:
    - crewai
    - autogen
    - openai-agents-sdk
  alternatives:
    - langfuse
---

### 初期化

```sh
pip install agentops
export AGENTOPS_API_KEY=...
```

```python
import agentops

agentops.init()   # 環境変数 AGENTOPS_API_KEY を読む。対応フレームワークの呼び出しは自動で記録される
```

### デコレータでスパンを付ける

```python
from agentops.sdk.decorators import agent, operation, session

@agent
class Researcher:
    @operation
    def search(self, query: str) -> str:
        ...

@session
def run():
    return Researcher().search("latest OpenTelemetry GenAI conventions")
```
