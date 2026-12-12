---
name:
  en: MLX LM
aliases:
  - mlx-lm
  - mlx_lm
  - MLX
  - mlx-community
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - cli
  - library
summary:
  ja: Apple Silicon向けMLX上でLLMを動かすPythonパッケージとCLI。Hugging Faceのモデル（mlx-communityに変換済み多数）での生成・チャット、量子化変換、LoRA/QLoRAファインチューニング、OpenAI互換サーバーを備え、Macでのローカル推論の定番。LM StudioのMLXエンジンの土台でもある。Apple製、MIT。
  en: Run LLMs with MLX and the Hugging Face Hub.
useCases:
  - Apple Silicon搭載のMacでLLMを効率よく動かしたいとき
  - MacでLoRAファインチューニングを試したいとき
  - Hugging FaceのモデルをMLX形式に変換・量子化したいとき
links:
  repo: https://github.com/ml-explore/mlx-lm
  docs: https://github.com/ml-explore/mlx-lm/blob/main/README.md
sources:
  github: ml-explore/mlx-lm
  pypi: mlx-lm
platforms:
  - macos
languages:
  - python
relations:
  alternatives:
    - llama-cpp
  pairs:
    - huggingface-hub
    - lm-studio
---

### インストール

```sh
pip install mlx-lm
```

### 生成とチャット

既定モデルは mlx-community/Llama-3.2-3B-Instruct-4bit。--model で変更

```sh
mlx_lm.generate --prompt "How tall is Mt Everest?"
mlx_lm.generate --model mistralai/Mistral-7B-Instruct-v0.3 --prompt "hello"
mlx_lm.chat
```

### 変換と量子化

Hugging Face のモデルを MLX 形式に変換して 4bit 量子化

```sh
mlx_lm.convert --model mistralai/Mistral-7B-Instruct-v0.3 -q
```

### Python API

```python
from mlx_lm import load, generate

model, tokenizer = load("mlx-community/Mistral-7B-Instruct-v0.3-4bit")
messages = [{"role": "user", "content": "Write a story about Einstein"}]
prompt = tokenizer.apply_chat_template(messages, add_generation_prompt=True)
text = generate(model, tokenizer, prompt=prompt, verbose=True)
```

### OpenAI 互換サーバー

```sh
mlx_lm.server --model mlx-community/Mistral-7B-Instruct-v0.3-4bit
```
