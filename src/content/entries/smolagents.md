---
name:
  en: smolagents
aliases:
  - smolagent
  - Hugging Face smolagents
  - CodeAgent
category:
  main: ai
  sub: framework
tags:
  - oss
  - library
  - cli
icon: si:huggingface
summary:
  ja: Hugging Face製のミニマルなエージェントライブラリ。ツール呼び出しをPythonコードとして書かせる CodeAgent が特徴（JSON形式の ToolCallingAgent もある）。モデル非依存（Inference Providers・LiteLLM・OpenAI互換・Ollama等）で、MCP、Hubでのツール共有、サンドボックス実行に対応。Apache-2.0。
  en: "smolagents: a barebones library for agents that think in code."
useCases:
  - ツール呼び出しをPythonコードで書かせる軽量なエージェントを試したいとき
  - Hugging Faceのモデルや推論プロバイダでエージェントを動かしたいとき
  - エージェントの生成コードをサンドボックスで安全に実行したいとき
links:
  website: https://huggingface.co/docs/smolagents
  repo: https://github.com/huggingface/smolagents
  docs: https://huggingface.co/docs/smolagents/index
sources:
  github: huggingface/smolagents
  pypi: smolagents
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - langgraph
    - pydantic-ai
  pairs:
    - huggingface-hub
    - litellm
---

### インストール

既定ツールセットつき

```sh
pip install "smolagents[toolkit]"
```

### CodeAgent を動かす

Web 検索ツールを持たせて実行

```python
from smolagents import CodeAgent, WebSearchTool, InferenceClientModel

model = InferenceClientModel()
agent = CodeAgent(tools=[WebSearchTool()], model=model, stream_outputs=True)
agent.run("How many seconds would it take for a leopard at full speed to run through Pont des Arts?")
```

### CLI から実行

smolagent（汎用）と webagent（ブラウザ操作）の2コマンド

```sh
smolagent "Plan a trip to Tokyo, Kyoto and Osaka between Mar 28 and Apr 7." \
  --model-type "InferenceClientModel" --model-id "Qwen/Qwen3-Next-80B-A3B-Thinking" \
  --imports pandas numpy --tools web_search
```
