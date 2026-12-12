---
name:
  en: Strands Agents
aliases:
  - strands-agents
  - "@strands-agents/sdk"
  - Strands Agents SDK
  - strands-harness
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
summary:
  ja: AWSが公開しているモデル駆動型のAIエージェントSDK（Python・TypeScript、Rustはプレビュー）。ツール・MCP・マルチエージェント・メモリ・ガードレール・トレーシングを備え、Amazon Bedrock（既定）のほかAnthropic・OpenAI・Gemini・Ollamaも使える。リポジトリは sdk-python から harness-sdk に改名。Apache-2.0。
  en: A model-driven approach to building AI agents in just a few lines of code.
useCases:
  - Amazon Bedrockを使うAIエージェントを作りたいとき
  - AWS上のサービスと組み合わせたエージェントをPythonで書きたいとき
  - モデル任せでツールを選ばせるシンプルなエージェントを作りたいとき
links:
  website: https://strandsagents.com/
  repo: https://github.com/strands-agents/harness-sdk
sources:
  github: strands-agents/harness-sdk
  pypi: strands-agents
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - typescript
  - rust
relations:
  alternatives:
    - openai-agents-sdk
    - claude-agent-sdk
    - google-adk
  pairs:
    - mcp
---

### インストール

Python SDK / TypeScript SDK（Node.js 22+ の ESM プロジェクト）

```sh
pip install strands-agents
npm install @strands-agents/sdk
```

既定のモデルは Amazon Bedrock なので AWS 認証情報を設定しておく

```sh
aws configure
```

### 最小のエージェント（Python）

組み込みツールを渡して実行

```python
from strands import Agent
from strands.vended_tools import http_request

agent = Agent(tools=[http_request])
agent("Tell me about the Strands harness features: https://strandsagents.com/docs/user-guide/harness/index.md")
```

### Strands harness（組み立て済みエージェント）

モデル・ツール・メモリ・コンテキスト管理の既定値つき

```sh
pip install strands-harness
```

```python
from strands_harness import create_harness

agent = create_harness()
agent("Find the slowest test in this repo and explain why it's slow")
```
