---
name:
  en: Microsoft Agent Framework
aliases:
  - MAF
  - agent-framework
  - Microsoft.Agents.AI
  - Agent Framework
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
  - library
summary:
  ja: Microsoft製のAIエージェント・マルチエージェントワークフロー用フレームワーク（.NET・Python・Go）。Semantic KernelとAutoGenの後継で、1.0は2026年4月GA。グラフ型ワークフロー、チェックポイント、MCP、OpenTelemetry、YAML宣言的エージェントを備え、Microsoft Foundryへデプロイできる。MIT。
  en: An open, multi-language framework for building production-grade AI agents and multi-agent workflows in .NET and Python.
useCases:
  - Semantic KernelやAutoGenから後継フレームワークへ移行したいとき
  - .NETでマルチエージェントのワークフローを作りたいとき
  - Microsoft Foundryへデプロイする前提でエージェントを組みたいとき
links:
  website: https://learn.microsoft.com/agent-framework/overview/agent-framework-overview
  repo: https://github.com/microsoft/agent-framework
  docs: https://learn.microsoft.com/agent-framework/
sources:
  github: microsoft/agent-framework
  pypi: agent-framework
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - csharp
  - go
relations:
  alternatives:
    - semantic-kernel
    - autogen
    - langgraph
    - google-adk
  pairs:
    - mcp
---

### インストール

Python / .NET

```sh
pip install agent-framework
dotnet add package Microsoft.Agents.AI
```

### 最小のエージェント（Python + Microsoft Foundry）

`az login` で認証し、エンドポイントとモデルは環境変数（FOUNDRY_PROJECT_ENDPOINT / FOUNDRY_MODEL）でも渡せる

```python
import asyncio
from agent_framework import Agent
from agent_framework.foundry import FoundryChatClient
from azure.identity import AzureCliCredential

async def main():
    agent = Agent(
        client=FoundryChatClient(credential=AzureCliCredential()),
        name="HaikuAgent",
        instructions="You are an upbeat assistant that writes beautifully.",
    )
    print(await agent.run("Write a haiku about Microsoft Agent Framework."))

asyncio.run(main())
```

### 移行ガイド

Semantic Kernel / AutoGen からの移行手順は公式ドキュメントにある

```text
https://learn.microsoft.com/en-us/agent-framework/migration-guide/from-semantic-kernel
https://learn.microsoft.com/en-us/agent-framework/migration-guide/from-autogen
```
