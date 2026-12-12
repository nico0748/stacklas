---
name:
  en: llama.cpp
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - cli
  - library
summary:
  ja: C/C++で書かれたLLM推論エンジン。量子化（GGUF形式）でCPUやApple Siliconでも高速に動く。多くのローカルLLMツールの基盤。
  en: LLM inference in C/C++.
useCases:
  - GPUのないPCやMacでLLMを動かしたいとき
  - GGUFに量子化したモデルをコマンドラインで推論したいとき
  - 自作アプリにLLM推論エンジンを組み込みたいとき
links:
  repo: https://github.com/ggml-org/llama.cpp
sources:
  github: ggml-org/llama.cpp
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - c
relations:
  alternatives:
    - vllm
---

### よく使うコマンド

Hugging Face のモデルで対話

```sh
llama-cli -hf ggml-org/gemma-3-1b-it-GGUF
```

OpenAI互換サーバー

```sh
llama-server -m model.gguf --port 8080
```
