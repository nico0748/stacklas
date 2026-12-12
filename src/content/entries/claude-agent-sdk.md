---
name:
  en: Claude Agent SDK
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
icon: devicon:claude/claude-original.svg
summary:
  ja: Claude Codeを支えるエージェントの仕組みをライブラリとして使えるAnthropicのSDK。ツール実行、ファイル操作、MCP連携を備えたエージェントを作れる。Python版とTypeScript版がある。
  en: Build agents on the same harness that powers Claude Code.
useCases:
  - Claude Codeと同じ仕組みのエージェントを自作アプリに組み込みたいとき
  - ファイル操作やコマンド実行をするエージェントをPythonで作りたいとき
  - MCP連携付きのエージェントをTypeScriptで作りたいとき
links:
  website: https://code.claude.com/docs/en/agent-sdk/overview
  repo: https://github.com/anthropics/claude-agent-sdk-python
sources:
  github: anthropics/claude-agent-sdk-python
  pypi: claude-agent-sdk
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - typescript
relations:
  alternatives:
    - langgraph
  pairs:
    - mcp
---

### インストール

Python

```sh
pip install claude-agent-sdk
```

TypeScript

```sh
npm install @anthropic-ai/claude-agent-sdk
```

### 最小コード（Python）

問い合わせてストリームで受け取る

```python
import anyio
from claude_agent_sdk import query

async def main():
    async for message in query(prompt="このリポジトリの構成を説明して"):
        print(message)

anyio.run(main)
```
