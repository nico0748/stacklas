---
name:
  en: Anthropic SDK
aliases:
  - anthropic
  - "@anthropic-ai/sdk"
  - Claude API SDK
  - anthropic-sdk-python
  - anthropic-sdk-typescript
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
icon: si:anthropic
summary:
  ja: Anthropic公式のClaude API用クライアントライブラリ。Messages API、ストリーミング、ツール使用、Message Batches、トークン計数などを型付きで扱え、リトライやタイムアウトも内蔵。Python・TypeScriptのほかJava・Go・C#・Ruby・PHP版があり、Bedrock・Google Cloud経由のクライアントもある。Apache-2.0（以前のリリースはMIT）。
  en: The official Python library for the Anthropic API.
useCases:
  - 自作アプリからClaude APIを型付きで呼び出したいとき
  - 大量のリクエストをMessage Batchesでまとめて処理したいとき
  - BedrockやGoogle Cloud経由でClaudeを使いたいとき
links:
  repo: https://github.com/anthropics/anthropic-sdk-python
  docs: https://platform.claude.com/docs/en/api/sdks/python
sources:
  github: anthropics/anthropic-sdk-python
  pypi: anthropic
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - typescript
  - java
  - go
  - csharp
  - ruby
  - php
relations:
  alternatives:
    - litellm
  pairs:
    - claude-agent-sdk
    - mcp
---

### インストール

Python / TypeScript

```sh
pip install anthropic
npm install @anthropic-ai/sdk
```

APIキーは環境変数で渡す（クライアントが自動で読む）

```sh
export ANTHROPIC_API_KEY="sk-ant-..."
```

### メッセージを送る（Python）

Messages API の基本形

```python
from anthropic import Anthropic

client = Anthropic()

message = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello, Claude"}],
)
print(message.content)
```

### ストリーミング（Python）

テキストを逐次受け取る

```python
with client.messages.stream(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "俳句を1つ詠んで"}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

### TypeScript

同じ API を TypeScript から

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const message = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 1024,
  messages: [{ role: "user", content: "Hello, Claude" }],
});
console.log(message.content);
```
