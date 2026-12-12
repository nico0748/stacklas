---
name:
  en: SGLang
aliases:
  - sglang
  - sgl-project
  - lmsysorg/sglang
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - server
  - library
summary:
  ja: LLM・VLM・拡散モデル向けの高速な推論・サービングフレームワーク。RadixAttentionによるプレフィックスキャッシュ、連続バッチ、投機的デコード、構造化出力、Prefill-Decode分離を備え、OpenAI互換APIを提供する。NVIDIA・AMD・TPUなど幅広いハードに対応し、vLLMと並ぶ定番。LMSYS発、Apache-2.0。
  en: SGLang is a fast serving framework for large language models and vision language models.
useCases:
  - GPUサーバーで大量のリクエストを高速にさばくLLM推論基盤が欲しいとき
  - 共通プレフィックスの多いプロンプトをキャッシュで効率化したいとき
  - AMDやTPUなどNVIDIA以外のハードでもLLMを提供したいとき
links:
  website: https://www.sglang.io/
  repo: https://github.com/sgl-project/sglang
  docs: https://docs.sglang.io/
sources:
  github: sgl-project/sglang
  pypi: sglang
platforms:
  - linux
languages:
  - python
  - cpp
relations:
  alternatives:
    - vllm
  pairs:
    - huggingface-hub
---

### インストール

Docker イメージ / uv（venv 内）

```sh
docker pull lmsysorg/sglang:latest
uv pip install --prerelease=allow sglang
```

### サーバーを起動

OpenAI 互換 API（既定ポート 30000）

```sh
python -m sglang.launch_server --model-path Qwen/Qwen3-0.6B --host 0.0.0.0 --port 30000
```

Docker で GPU を使って起動

```sh
docker run --gpus all --shm-size 32g -p 30000:30000 \
  -v ~/.cache/huggingface:/root/.cache/huggingface \
  lmsysorg/sglang:latest \
  python3 -m sglang.launch_server --model-path Qwen/Qwen3-0.6B --host 0.0.0.0 --port 30000
```

### リクエスト

```sh
curl http://localhost:30000/v1/chat/completions -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen3-0.6B", "messages": [{"role": "user", "content": "Hello"}]}'
```
