---
name:
  en: Hugging Face Hub (huggingface_hub / hf CLI)
aliases:
  - huggingface_hub
  - huggingface-hub
  - hf
  - huggingface-cli
  - Hugging Face Inference Providers
  - InferenceClient
  - "@huggingface/inference"
category:
  main: ai
  sub: sdk
tags:
  - oss
  - library
  - cli
icon: si:huggingface
summary:
  ja: Hugging Face公式のHubクライアント（Pythonライブラリと hf CLI）。モデル・データセットのダウンロード／アップロード、リポジトリ管理に加え、InferenceClientで各社の推論プロバイダ（Inference Providers）をOpenAI風APIで呼べる。旧CLI名 huggingface-cli は hf に置き換え。Apache-2.0。
  en: The official CLI and Python client for the Hugging Face Hub.
useCases:
  - Hugging Faceのモデルやデータセットをコマンドでダウンロードしたいとき
  - 学習したモデルをHubのリポジトリにアップロードしたいとき
  - 複数の推論プロバイダをOpenAI風のAPIで呼びたいとき
links:
  website: https://huggingface.co/
  repo: https://github.com/huggingface/huggingface_hub
  docs: https://huggingface.co/docs/huggingface_hub
sources:
  github: huggingface/huggingface_hub
  pypi: huggingface-hub
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  pairs:
    - transformers
    - llama-cpp
    - vllm
---

### hf CLI

インストール（macOS / Linux。pip install huggingface_hub でも入る）

```sh
curl -LsSf https://hf.co/cli/install.sh | bash
```

ログイン / モデルのダウンロード / アップロード

```sh
hf auth login
hf download Qwen/Qwen3-0.6B
hf upload username/my-cool-model ./model.safetensors
```

### Python でダウンロード

1ファイル / リポジトリ丸ごと（ローカルキャッシュに保存）

```python
from huggingface_hub import hf_hub_download, snapshot_download

hf_hub_download(repo_id="zai-org/GLM-5.2", filename="config.json")
snapshot_download("sentence-transformers/all-MiniLM-L6-v2")
```

### Inference Providers を呼ぶ

OpenAI 風のチャット API（HF_TOKEN を使用）

```python
from huggingface_hub import InferenceClient

client = InferenceClient(provider="auto")
completion = client.chat.completions.create(
    model="openai/gpt-oss-120b",
    messages=[{"role": "user", "content": "Hello"}],
)
print(completion.choices[0].message.content)
```
