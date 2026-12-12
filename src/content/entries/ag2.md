---
name:
  en: AG2
aliases:
  - ag2
  - AG2 Classic
  - ag2-classic
  - AutoGen fork
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - library
summary:
  ja: AutoGen 0.2系の開発者らが立ち上げたコミュニティ主導のマルチエージェントフレームワーク（旧AutoGenフォーク）。v1.0で新API（import ag2、Agent）に刷新され、旧API（import autogen、ConversableAgent等）は ag2-classic に分離。v1.0は旧APIと非互換のため、既存コードは ag2-classic に固定する。Apache-2.0。
  en: "AG2 (formerly AutoGen): The Open-Source AgentOS."
useCases:
  - AutoGen 0.2系の書き方を引き継いでマルチエージェントを作りたいとき
  - 既存のAutoGen 0.2系コードをag2-classicで動かし続けたいとき
  - コミュニティ主導のPython製マルチエージェント基盤を使いたいとき
links:
  website: https://ag2.ai/
  repo: https://github.com/ag2ai/ag2
  docs: https://docs.ag2.ai/
sources:
  github: ag2ai/ag2
  pypi: ag2
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - autogen
    - crewai
    - microsoft-agent-framework
---

### インストール

v1.0（Python 3.11+。使うプロバイダの extra を付ける）

```sh
pip install "ag2[openai]"
```

旧 API（import autogen / ConversableAgent / GroupChat）を使い続ける場合

```sh
pip install ag2-classic
```

### 最初のエージェント（v1.0）

非同期 API。返信本文は reply.body

```python
import asyncio
from ag2 import Agent
from ag2.config import OpenAICompletionsConfig

agent = Agent(
    "assistant",
    prompt="You are a helpful assistant.",
    config=OpenAICompletionsConfig(model="gpt-4o-mini"),
)

async def main() -> None:
    reply = await agent.ask("Summarize the main differences between Python lists and tuples.")
    print(reply.body)

asyncio.run(main())
```
