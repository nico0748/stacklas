---
name:
  en: OpenAI SDK
aliases:
  - openai
  - openai-python
  - openai-node
  - OpenAI API SDK
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
icon: file:openai-agents-sdk.svg
summary:
  ja: OpenAI公式のAPIクライアントライブラリ。Responses API（現在の主要API）・Chat Completions・埋め込み・画像・音声・Realtimeを型付きで呼べ、ストリーミングや自動リトライを備える。Python・TS/JSのほかJava・Go・.NET・Ruby版もある。base_urlを変えればOpenAI互換API（vLLM・Ollama等）にも使える。Apache-2.0。
  en: The official Python library for the OpenAI API.
useCases:
  - 自作アプリからOpenAI APIを型付きで呼び出したいとき
  - vLLMやOllamaなどOpenAI互換のAPIを同じコードで呼びたいとき
  - Realtime APIで音声のやり取りを実装したいとき
links:
  website: https://developers.openai.com/
  repo: https://github.com/openai/openai-python
  docs: https://developers.openai.com/api/reference/resources/responses
sources:
  github: openai/openai-python
  pypi: openai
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
relations:
  alternatives:
    - anthropic-sdk
    - litellm
  pairs:
    - openai-agents-sdk
---

### インストール

Python / TypeScript

```sh
pip install openai
npm install openai
```

APIキーは環境変数で渡す

```sh
export OPENAI_API_KEY="sk-..."
```

### Responses API（Python）

テキスト生成の基本形

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model="gpt-6.2-sol",
    instructions="You are a coding assistant.",
    input="Python でクラスのインスタンスか判定するには？",
)
print(response.output_text)
```

### OpenAI 互換サーバーに向ける

base_url を差し替える（例: ローカルの Ollama）

```python
client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")
```

### TypeScript

同じ API を TypeScript から

```typescript
import OpenAI from "openai";

const client = new OpenAI();
const response = await client.responses.create({
  model: "gpt-6.2-sol",
  input: "Hello!",
});
console.log(response.output_text);
```
