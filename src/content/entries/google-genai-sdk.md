---
name:
  en: Google Gen AI SDK
aliases:
  - google-genai
  - "@google/genai"
  - Gemini API SDK
  - python-genai
  - js-genai
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
icon: si:googlegemini
summary:
  ja: Google公式のGemini用SDK。Gemini Developer APIとGoogle Cloudのgemini platform（旧Vertex AI）を同じコードで呼べる。新規コードはInteractions API推奨で、generate_contentも使える。Python・JS/TS・Go・Java・.NET版。旧google-generativeaiの後継。Apache-2.0。
  en: Google Gen AI SDK for the Gemini Developer API and Gemini platform APIs.
useCases:
  - 自作アプリからGemini APIを呼び出したいとき
  - Gemini Developer APIとGoogle Cloudを同じコードで切り替えたいとき
  - 旧google-generativeaiから移行したいとき
links:
  website: https://ai.google.dev/
  repo: https://github.com/googleapis/python-genai
  docs: https://googleapis.github.io/python-genai/
sources:
  github: googleapis/python-genai
  pypi: google-genai
platforms:
  - linux
  - macos
  - windows
languages:
  - python
  - typescript
  - go
  - java
  - csharp
relations:
  alternatives:
    - openai-sdk
    - anthropic-sdk
  pairs:
    - google-adk
---

### インストール

Python / TypeScript

```sh
pip install google-genai
npm install @google/genai
```

APIキー（Gemini Developer API）は環境変数で渡す

```sh
export GEMINI_API_KEY="..."
```

### テキスト生成（Interactions API）

新規コード向けの標準インターフェース

```python
from google import genai

client = genai.Client()

interaction = client.interactions.create(
    model="gemini-4-hydrogen",
    input="Why is the sky blue?",
)
print(interaction.output_text)
```

### Gemini platform（旧 Vertex AI）を使う

Google Cloud プロジェクト経由で呼ぶクライアント

```python
from google import genai

client = genai.Client(enterprise=True, project="your-project-id", location="global")
```

### 従来の generate_content

既存コードとの互換用（引き続きサポート）

```python
response = client.models.generate_content(
    model="gemini-4-hydrogen",
    contents="Why is the sky blue?",
)
print(response.text)
```
