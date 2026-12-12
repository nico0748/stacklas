---
name:
  en: Text Generation Inference (TGI)
aliases:
  - TGI
  - text-generation-inference
  - text-generation-launcher
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - server
icon: si:huggingface
summary:
  ja: Hugging Face製のLLM推論サーバー。テンソル並列、連続バッチ、量子化、ストリーミング、OpenAI互換APIを備え、Inference EndpointsやHuggingChatの基盤だった。現在はメンテナンスモードで、HF自身が新規利用にはvLLM・SGLang、ローカルにはllama.cpp・MLXを推奨している。Apache-2.0。
  en: Large Language Model Text Generation Inference.
useCases:
  - 既存のTGIベースの推論サーバーを運用し続けるとき
  - TGIからvLLMやSGLangへの移行前に挙動を比較したいとき
links:
  website: https://huggingface.co/docs/text-generation-inference
  repo: https://github.com/huggingface/text-generation-inference
  docs: https://huggingface.co/docs/text-generation-inference/index
sources:
  github: huggingface/text-generation-inference
platforms:
  - linux
languages:
  - rust
  - python
relations:
  alternatives:
    - vllm
    - sglang
---

### Docker で起動

```sh
model=HuggingFaceH4/zephyr-7b-beta
volume=$PWD/data
docker run --gpus all --shm-size 1g -p 8080:80 -v $volume:/data \
  ghcr.io/huggingface/text-generation-inference:3.3.5 --model-id $model
```

### リクエスト

OpenAI 互換の Messages API

```sh
curl localhost:8080/v1/chat/completions -X POST -H "Content-Type: application/json" \
  -d '{"model": "tgi", "messages": [{"role": "user", "content": "What is deep learning?"}], "stream": true}'
```

### 起動オプションの一覧

```sh
text-generation-launcher --help
```
