---
name:
  en: TextGen
aliases:
  - text-generation-webui
  - oobabooga
  - Text Generation Web UI
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - gui
  - self-hosted
summary:
  ja: ローカルLLMをチャット・ノートブック形式で使うデスクトップアプリ／Web UI（旧称 text-generation-webui、通称 oobabooga。リポジトリも oobabooga/textgen に改名）。llama.cpp・ik_llama.cpp・ExLlamaV3・Transformers・TensorRT-LLM をバックエンドに切り替えられ、OpenAI/Anthropic互換API、ツール呼び出し・MCP、LoRA学習、画像生成タブ、拡張機能を備える。依存同梱のポータブル版あり。AGPL-3.0。
  en: A desktop app for local LLMs. Open source, no telemetry.
links:
  repo: https://github.com/oobabooga/textgen
  docs: https://github.com/oobabooga/textgen/wiki
sources:
  github: oobabooga/textgen
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - llama-cpp
  alternatives:
    - lm-studio
    - koboldcpp
    - open-webui
---

### ポータブル版（venv）で起動

ブラウザで使う Web UI を API 付きで起動する（GGUF は user_data/models に置く）

```sh
git clone https://github.com/oobabooga/textgen
cd textgen
python -m venv venv
source venv/bin/activate
pip install -r requirements/portable/requirements.txt --upgrade
python server.py --portable --api --auto-launch
```

### フルインストール（ワンクリック）

ExLlamaV3・Transformers・学習・拡張機能を使う場合。初回に GPU を選ぶと http://127.0.0.1:7860 で開く

```sh
./start_linux.sh
./start_linux.sh --help
./update_wizard_linux.sh
```

### OpenAI 互換 API

--api で有効化すると既定で 5000 番ポートに Chat/Completions/Messages エンドポイントが立つ

```sh
curl http://127.0.0.1:5000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "Hello!"}]}'
```
