---
name:
  en: CAMEL
aliases:
  - camel-ai
  - CAMEL-AI
  - OWL
  - Communicative Agents for AI Society
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - library
summary:
  ja: CAMEL-AIコミュニティのマルチエージェントフレームワーク（NeurIPS 2023のロールプレイ型エージェント論文が起点）。ChatAgent、役割分担型のRolePlaying・Workforce、豊富なツールキット・MCP連携、合成データ生成機能を持ち、研究用途やOWLなどの派生プロジェクトの基盤になっている。Apache-2.0。
  en: "CAMEL: The first and the best multi-agent framework. Finding the Scaling Law of Agents."
useCases:
  - 役割を与えた複数エージェントのロールプレイ型協調を研究したいとき
  - LLMを使って学習用の合成データを生成したいとき
  - 豊富なツールキットを持つマルチエージェント基盤を試したいとき
links:
  website: https://www.camel-ai.org/
  repo: https://github.com/camel-ai/camel
  docs: https://docs.camel-ai.org/
sources:
  github: camel-ai/camel
  pypi: camel-ai
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - crewai
    - autogen
---

### インストール

```sh
pip install camel-ai
pip install 'camel-ai[web_tools]'   # 検索などのツールキット込み
```

### ChatAgent にツールを持たせる

```python
from camel.models import ModelFactory
from camel.types import ModelPlatformType, ModelType
from camel.agents import ChatAgent
from camel.toolkits import SearchToolkit

model = ModelFactory.create(
    model_platform=ModelPlatformType.OPENAI,
    model_type=ModelType.GPT_4O,
    model_config_dict={"temperature": 0.0},
)
agent = ChatAgent(model=model, tools=[SearchToolkit().search_duckduckgo])

response = agent.step("What is CAMEL-AI?")
print(response.msgs[0].content)
```
