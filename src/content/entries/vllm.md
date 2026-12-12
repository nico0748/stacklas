---
name:
  en: vLLM
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - server
icon: si:vllm
summary:
  ja: GPU向けの高スループットなLLM推論・サービングエンジン。PagedAttentionで効率よく多数のリクエストをさばく。
  en: High-throughput LLM inference and serving engine.
useCases:
  - GPUサーバーで多数のリクエストを高スループットにさばきたいとき
  - オープンモデルをOpenAI互換APIとして本番提供したいとき
  - 自社でLLM推論基盤を構築したいとき
links:
  website: https://docs.vllm.ai/
  repo: https://github.com/vllm-project/vllm
sources:
  github: vllm-project/vllm
  pypi: vllm
platforms:
  - linux
languages:
  - python
relations:
  depends:
    - pytorch
---

### よく使うコマンド

OpenAI互換APIサーバーを起動

```sh
vllm serve Qwen/Qwen2.5-1.5B-Instruct
```
