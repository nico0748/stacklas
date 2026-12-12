---
name:
  en: LiteLLM
aliases:
  - litellm
  - LiteLLM Proxy
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
  - server
  - self-hosted
summary:
  ja: 100以上のLLMプロバイダをOpenAI互換の形式で呼べるPython SDK兼AIゲートウェイ（プロキシ）。キー管理・予算・レート制限・フォールバックを備える。MITだが enterprise 機能は商用ライセンス。2026年にPyPI版の乗っ取り（1.82.7/1.82.8、1.107.0）が起きたため、バージョン固定とハッシュ検証を推奨。
  en: Python SDK and AI Gateway to call 100+ LLM APIs in OpenAI format.
useCases:
  - 複数のLLMプロバイダをOpenAI互換の形式で同じコードから呼びたいとき
  - 社内向けにAPIキー・予算・レート制限を一元管理するゲートウェイを立てたいとき
  - モデル障害時に別プロバイダへ自動フォールバックさせたいとき
links:
  website: https://www.litellm.ai/
  repo: https://github.com/BerriAI/litellm
  docs: https://docs.litellm.ai/
sources:
  github: BerriAI/litellm
  pypi: litellm
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  pairs:
    - ollama
    - vllm
---

### SDK

プロバイダを `provider/model` で切り替えて同じ形式で呼ぶ

```python
from litellm import completion

res = completion(model="anthropic/claude-sonnet-4-5", messages=[{"role": "user", "content": "Hello!"}])
print(res.choices[0].message.content)
```

### プロキシ（AI ゲートウェイ）

インストールして起動（既定ポート 4000）

```sh
pip install "litellm[proxy]"
litellm --config config.yaml
```

config.yaml の例

```yaml
model_list:
  - model_name: claude
    litellm_params:
      model: anthropic/claude-sonnet-4-5
      api_key: os.environ/ANTHROPIC_API_KEY
  - model_name: local
    litellm_params:
      model: ollama/llama3.2
      api_base: http://localhost:11434
```

OpenAI 互換 API として呼ぶ

```sh
curl http://localhost:4000/v1/chat/completions \
  -H "Authorization: Bearer $LITELLM_MASTER_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model": "claude", "messages": [{"role": "user", "content": "Hello"}]}'
```
