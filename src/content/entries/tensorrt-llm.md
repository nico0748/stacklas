---
name:
  en: TensorRT-LLM
aliases:
  - TensorRT LLM
  - tensorrt_llm
  - trtllm-serve
  - NVIDIA TensorRT-LLM
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - library
  - server
icon: si:nvidia
summary:
  ja: NVIDIA製のLLM推論最適化ライブラリ。NVIDIA GPU向けの専用カーネル、インフライトバッチ、ページドKVキャッシュ、FP8/FP4量子化、投機的デコード、マルチGPU並列を備え、Python LLM APIとOpenAI互換サーバー trtllm-serve で使える。NVIDIA GPU専用。大部分はApache-2.0（一部NVIDIAライセンス）。
  en: TensorRT LLM provides users with an easy-to-use Python API to define Large Language Models and support state-of-the-art optimizations to perform inference efficiently on NVIDIA GPUs.
useCases:
  - NVIDIA GPUでLLM推論の性能を限界まで引き出したいとき
  - FP8やFP4の量子化で推論コストを下げたいとき
  - 複数GPUにまたがる大規模モデルをサービングしたいとき
links:
  website: https://developer.nvidia.com/tensorrt-llm
  repo: https://github.com/NVIDIA/TensorRT-LLM
  docs: https://nvidia.github.io/TensorRT-LLM/
sources:
  github: NVIDIA/TensorRT-LLM
  pypi: tensorrt-llm
license: Apache-2.0（一部 NVIDIA Software License Agreement）
platforms:
  - linux
languages:
  - python
  - cpp
relations:
  alternatives:
    - vllm
    - sglang
---

### インストール

```sh
pip install tensorrt_llm
```

### OpenAI 互換サーバー

Hugging Face のモデル ID を指定して起動（既定ポート 8000）

```sh
trtllm-serve "TinyLlama/TinyLlama-1.1B-Chat-v1.0"
```

```sh
curl http://localhost:8000/v1/chat/completions -H "Content-Type: application/json" \
  -d '{"model": "TinyLlama/TinyLlama-1.1B-Chat-v1.0", "messages": [{"role": "user", "content": "Hello"}]}'
```

### Python LLM API

```python
from tensorrt_llm import LLM, SamplingParams

llm = LLM(model="TinyLlama/TinyLlama-1.1B-Chat-v1.0")
outputs = llm.generate(["Hello, my name is"], SamplingParams(temperature=0.8, top_p=0.95))
for output in outputs:
    print(output.outputs[0].text)
```
