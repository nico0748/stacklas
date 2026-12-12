---
name:
  en: Semantic Kernel
aliases:
  - SK
  - Microsoft.SemanticKernel
category:
  main: ai
  sub: framework
tags:
  - oss
  - framework
summary:
  ja: Microsoft製のモデル非依存なAIエージェントSDK（C#・Python・Java）。プラグイン（関数）・MCP・ベクトルストア連携を備える。後継のMicrosoft Agent Framework 1.0（2026年4月GA）に機能開発が移り、SKは重大バグ・セキュリティ修正中心の保守（GA後少なくとも1年）。MITライセンス。
  en: Model-agnostic SDK to build, orchestrate, and deploy AI agents and multi-agent systems.
useCases:
  - 既存のSemantic Kernelアプリを保守しながら移行を計画するとき
  - C#のアプリにプラグイン形式でAI機能を組み込みたいとき
links:
  website: https://learn.microsoft.com/en-us/semantic-kernel/overview/
  repo: https://github.com/microsoft/semantic-kernel
sources:
  github: microsoft/semantic-kernel
  pypi: semantic-kernel
platforms:
  - linux
  - macos
  - windows
languages:
  - csharp
  - python
  - java
relations:
  alternatives:
    - langchain
    - autogen
---

### インストール

Python / .NET

```sh
pip install semantic-kernel
dotnet add package Microsoft.SemanticKernel
dotnet add package Microsoft.SemanticKernel.Agents.Core
```

### エージェント（Python）

Azure OpenAI（環境変数で設定）を使うエージェント

```python
import asyncio
from semantic_kernel.agents import ChatCompletionAgent
from semantic_kernel.connectors.ai.open_ai import AzureChatCompletion

async def main():
    agent = ChatCompletionAgent(
        service=AzureChatCompletion(),
        name="SK-Assistant",
        instructions="You are a helpful assistant.",
    )
    response = await agent.get_response(messages="Semantic Kernel について俳句を詠んで")
    print(response.content)

asyncio.run(main())
```

### 後継への移行

Microsoft Agent Framework（新規はこちらを推奨）

```sh
pip install agent-framework
dotnet add package Microsoft.Agents.AI
```
