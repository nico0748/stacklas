---
name:
  en: OpenAI Agents SDK
aliases:
  - openai-agents
  - "@openai/agents"
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
summary:
  ja: OpenAI製の軽量なマルチエージェントSDK（Python・TypeScript）。エージェント、ツール、ハンドオフ、ガードレール、セッション、トレーシングを少ない概念で扱える。Responses / Chat Completions API のほか100以上の他社モデルにも対応。MITライセンス。
  en: A lightweight, powerful framework for multi-agent workflows.
useCases:
  - 少ない概念でマルチエージェントのハンドオフを組みたいとき
  - ガードレールやトレーシング付きのエージェントを作りたいとき
  - OpenAIのResponses APIを前提にエージェントを作りたいとき
links:
  website: https://openai.github.io/openai-agents-python/
  repo: https://github.com/openai/openai-agents-python
sources:
  github: openai/openai-agents-python
  pypi: openai-agents
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - typescript
relations:
  alternatives:
    - claude-agent-sdk
  pairs:
    - mcp
---

### インストール

Python / TypeScript

```sh
pip install openai-agents
npm install @openai/agents zod
```

### 最小コード（Python）

```python
from agents import Agent, Runner

agent = Agent(name="Assistant", instructions="You are a helpful assistant")
result = Runner.run_sync(agent, "再帰についての俳句を書いて")
print(result.final_output)
```

### ツールとハンドオフ

関数ツールを持つエージェントと、振り分け役のエージェント

```python
from agents import Agent, Runner, function_tool

@function_tool
def get_weather(city: str) -> str:
    return f"{city} は晴れ"

weather_agent = Agent(name="Weather", instructions="天気に答える", tools=[get_weather])
triage = Agent(name="Triage", instructions="適切なエージェントに引き継ぐ", handoffs=[weather_agent])

print(Runner.run_sync(triage, "東京の天気は？").final_output)
```
