---
name:
  en: Open Responses
aliases:
  - openresponses
  - Open Responses API
  - OpenAI Responses API
category:
  main: ai
  sub: protocol
tags:
  - oss
  - spec
summary:
  ja: OpenAIのResponses APIを基にした、複数プロバイダで相互運用できるLLM API仕様。2026年1月にOpenAIが発表し、LF Projects配下で管理される。エージェントループ、Item、ストリーミングイベント、拡張方法を定め、OpenAPI仕様と適合性テストを提供する。Vercel・OpenRouter・Hugging Face・Ollama・vLLMなどが支持。Apache-2.0。
  en: An open-source specification for multi-provider, interoperable LLM interfaces inspired by the OpenAI Responses API.
useCases:
  - Responses API形式で複数のLLMプロバイダを切り替えたいとき
  - 自作の推論サーバーをResponses API互換にしたいとき
  - 適合性テストでAPI実装の互換性を確かめたいとき
links:
  website: https://www.openresponses.org/
  repo: https://github.com/openresponses/openresponses
  docs: https://www.openresponses.org/specification
sources:
  github: openresponses/openresponses
  versionFrom: none
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  pairs:
    - openai-sdk
    - vllm
    - ollama
---

### 仕様ファイル

最新の OpenAPI 定義と日付つきリリース

```text
public/openapi/openapi.json
public/openapi/<YYYY-MM-DD>/openapi.json
```

### 自分の API の適合性をテストする

リポジトリの CLI ランナー（Web 版は openresponses.org/compliance）

```sh
git clone https://github.com/openresponses/openresponses
cd openresponses && bun install
bun run test:compliance --base-url http://localhost:8000/v1 --api-key $API_KEY
```

特定のテストだけ実行

```sh
bun run test:compliance --base-url http://localhost:8000/v1 --api-key $API_KEY \
  --filter basic-response,streaming-response
```
