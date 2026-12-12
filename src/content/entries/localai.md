---
name:
  en: LocalAI
aliases:
  - local-ai
  - localai.io
  - mudler/LocalAI
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - self-hosted
  - server
summary:
  ja: 自分のマシンでオープンモデルを動かす、OpenAI・Anthropic互換APIのセルフホスト型AIサーバー。テキスト・画像・音声の生成、音声認識、埋め込みを1つのAPIで提供し、llama.cpp・vLLM・transformers・whisperなど多数のバックエンドを入れ替えられる。GPUなしでも動く。Go製、MIT。
  en: Run open models for chat, images, speech and video on your own machines, with OpenAI- and Anthropic-compatible APIs.
useCases:
  - OpenAI互換APIのサーバーを自前のマシンで立てたいとき
  - テキスト・画像・音声の生成を1つのAPIでまとめて提供したいとき
  - GPUのないサーバーでオープンモデルを動かしたいとき
links:
  website: https://localai.io/
  repo: https://github.com/mudler/LocalAI
  docs: https://localai.io/docs/start/quickstart/
sources:
  github: mudler/LocalAI
platforms:
  - linux
  - macos
  - windows
languages:
  - go
  - cpp
  - python
relations:
  alternatives:
    - ollama
    - vllm
  pairs:
    - llama-cpp
---

### インストールと起動

スクリプト（Linux・Apple Silicon macOS）でバイナリを入れ、:8080 で起動

```sh
curl -sSL https://localai.io/install.sh | sh
local-ai
```

Docker Compose

```sh
curl -fsSL https://localai.io/install/docker-compose.yaml -o docker-compose.yaml
docker compose up -d
```

NVIDIA GPU（CUDA 12）イメージを直接起動

```sh
docker run -ti --name local-ai -p 8080:8080 --gpus all localai/localai:latest-gpu-nvidia-cuda-12
```

### モデルを動かす

ギャラリー / Hugging Face / Ollama レジストリから

```sh
local-ai models list
local-ai run gemma-4-e2b-it-qat-q4_0
local-ai run huggingface://TheBloke/phi-2-GGUF/phi-2.Q8_0.gguf
local-ai run ollama://gemma:2b
```

### OpenAI 互換 API

```sh
curl http://localhost:8080/v1/chat/completions -H "Content-Type: application/json" \
  -d '{"model": "gemma-4-e2b-it-qat-q4_0", "messages": [{"role": "user", "content": "Hello"}]}'
```
