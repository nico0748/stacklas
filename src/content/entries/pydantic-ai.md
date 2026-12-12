---
name:
  en: Pydantic AI
aliases:
  - pydantic-ai
  - PydanticAI
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
icon: si:pydantic
summary:
  ja: Pydanticチーム製の型安全なPython向けエージェントフレームワーク。出力をPydanticモデルで検証し、依存性注入・ツール・MCP・Temporalによる耐久実行に対応。モデル非依存でLogfire（OpenTelemetry）で計測できる。MITライセンス。
  en: AI Agent Framework, the Pydantic way.
useCases:
  - LLMの出力をPydanticモデルで検証しながら型安全に扱いたいとき
  - FastAPIのような書き心地でPythonのエージェントを作りたいとき
  - Logfireでエージェントの動作を計測・可視化したいとき
links:
  website: https://pydantic.dev/docs/ai/
  repo: https://github.com/pydantic/pydantic-ai
sources:
  github: pydantic/pydantic-ai
  pypi: pydantic-ai
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  alternatives:
    - langchain
    - openai-agents-sdk
  pairs:
    - mcp
---

### インストール

```sh
uv add pydantic-ai
```

### 構造化出力 + ツール

戻り値の型を Pydantic モデルで保証する

```python
from typing import Literal
from pydantic import BaseModel
from pydantic_ai import Agent, RunContext

class Sentiment(BaseModel):
    label: Literal["positive", "negative", "neutral"]
    score: float

agent = Agent("anthropic:claude-sonnet-4-5", output_type=Sentiment)

@agent.tool
def recent_reviews(ctx: RunContext, product: str) -> list[str]:
    """製品の最新レビューを取得する"""
    return ["新しいリリースで不満が全部直った！"]

result = agent.run_sync("Extract アプリの評判は？")
print(result.output)
```

### モデル指定

`provider:model` 形式で切り替える（API キーは環境変数で渡す）

```python
Agent("openai:gpt-5")
Agent("google:gemini-3.8-flash")
```
