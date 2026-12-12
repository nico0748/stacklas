---
name:
  en: AutoGen
aliases:
  - Microsoft AutoGen
  - autogen-agentchat
  - AutoGen Studio
  - pyautogen
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
summary:
  ja: Microsoft Research発のマルチエージェントフレームワーク。現在は保守終了（READMEでアーカイブを宣言し、バグ・セキュリティ修正も行わない。最終版は autogen-agentchat 0.7.5）。新規は後継のMicrosoft Agent Frameworkを推奨。旧0.2系を引き継いだコミュニティフォークは AG2。
  en: A framework for building multi-agent AI applications (archived; successor is Microsoft Agent Framework).
useCases:
  - 既存のAutoGenコードを保守しながら移行先を検討するとき
  - Microsoft Agent Frameworkへの移行前に既存の動作を確認したいとき
links:
  website: https://microsoft.github.io/autogen/
  repo: https://github.com/microsoft/autogen
sources:
  github: microsoft/autogen
  pypi: autogen-agentchat
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - csharp
relations:
  alternatives:
    - langgraph
---

### 移行先（新規はこちら）

Microsoft Agent Framework（AutoGen / Semantic Kernel の後継）

```sh
pip install agent-framework
```

コミュニティフォーク AG2（新API / 旧 `import autogen` 互換）

```sh
pip install "ag2[openai]"
pip install ag2-classic
```

### 既存コードの保守（AgentChat）

インストール

```sh
pip install -U "autogen-agentchat" "autogen-ext[openai]"
```

最小のアシスタントエージェント

```python
import asyncio
from autogen_agentchat.agents import AssistantAgent
from autogen_ext.models.openai import OpenAIChatCompletionClient

async def main() -> None:
    model_client = OpenAIChatCompletionClient(model="gpt-4.1")
    agent = AssistantAgent("assistant", model_client=model_client)
    print(await agent.run(task="Say 'Hello World!'"))
    await model_client.close()

asyncio.run(main())
```
