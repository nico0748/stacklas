---
name:
  en: Haystack
aliases:
  - haystack-ai
  - deepset Haystack
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
icon: si:haystack
summary:
  ja: deepset製のLLMアプリ・RAG構築用Pythonフレームワーク。検索・ランキング・生成などのコンポーネントをパイプラインでつなぎ、ツールを使うAgentも作れる。Hayhooksでパイプラインを REST API や MCP サーバーとして公開できる。Apache-2.0。
  en: Open-source AI orchestration framework for building production-ready LLM applications.
useCases:
  - 検索とランキングと生成を組み合わせたRAGパイプラインを作りたいとき
  - 作ったパイプラインをREST APIやMCPサーバーとして公開したいとき
  - 部品を差し替えながら本番向けの検索システムを組みたいとき
links:
  website: https://haystack.deepset.ai/
  repo: https://github.com/deepset-ai/haystack
  docs: https://docs.haystack.deepset.ai/docs/intro
sources:
  github: deepset-ai/haystack
  pypi: haystack-ai
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - llamaindex
    - langchain
  pairs:
    - qdrant
---

### インストール

パッケージ名は `haystack-ai`（旧 1.x の `farm-haystack` とは別物）

```sh
pip install haystack-ai
```

### パイプライン

プロンプト生成 → LLM をつなぐ

```python
from haystack import Pipeline
from haystack.components.builders import ChatPromptBuilder
from haystack.components.generators.chat import OpenAIChatGenerator
from haystack.dataclasses import ChatMessage

template = [ChatMessage.from_user("次の質問に日本語で答えて: {{question}}")]

pipe = Pipeline()
pipe.add_component("prompt", ChatPromptBuilder(template=template, required_variables=["question"]))
pipe.add_component("llm", OpenAIChatGenerator())
pipe.connect("prompt.prompt", "llm.messages")

result = pipe.run({"prompt": {"question": "RAG とは？"}})
print(result["llm"]["replies"][0].text)
```

### Agent

関数をツールにして Agent に渡す

```python
from haystack.components.agents import Agent
from haystack.components.generators.chat import OpenAIChatGenerator
from haystack.dataclasses import ChatMessage
from haystack.tools import tool

@tool
def search(query: str) -> str:
    """Web を検索する"""
    return "..."

agent = Agent(chat_generator=OpenAIChatGenerator(), tools=[search])
result = agent.run(messages=[ChatMessage.from_user("フランスのチップの相場は？")])
print(result["last_message"].text)
```
