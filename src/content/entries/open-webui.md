---
name:
  en: Open WebUI
aliases:
  - open-webui
  - Ollama WebUI
  - openwebui
category:
  main: ai
  sub: chat-ui
tags:
  - self-hosted
  - gui
  - server
summary:
  ja: Ollama・OpenAI互換APIなどにつないで使う、セルフホスト型のChatGPT風Web UI（旧Ollama WebUI）。マルチユーザー・権限管理、RAG、Web検索、ツール・MCP、画像生成、音声入出力を備え、オフラインでも動くローカルLLMの定番フロントエンド。2025年からOpen WebUI License（BSD-3-Clauseにブランド表示の保持義務を加えた独自ライセンス）。
  en: User-friendly AI interface (supports Ollama, OpenAI API, ...).
useCases:
  - Ollamaのローカルモデルをブラウザから使えるチャット画面を立てたいとき
  - オフライン環境で社内向けのAIチャットを運用したいとき
  - ユーザーごとの権限管理付きでRAGやWeb検索を使わせたいとき
links:
  website: https://openwebui.com/
  repo: https://github.com/open-webui/open-webui
  docs: https://docs.openwebui.com/
sources:
  github: open-webui/open-webui
  pypi: open-webui
license: Open WebUI License（BSD-3-Clause + ブランド保持条項）
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - python
  - typescript
relations:
  pairs:
    - ollama
    - llama-cpp
  alternatives:
    - lm-studio
---

### Docker で起動

http://localhost:3000 で開く（同じホストの Ollama に接続）

```sh
docker run -d -p 3000:8080 --add-host=host.docker.internal:host-gateway \
  -v open-webui:/app/backend/data --name open-webui --restart always \
  ghcr.io/open-webui/open-webui:main
```

Ollama 同梱イメージ（GPU 利用）

```sh
docker run -d -p 3000:8080 --gpus all -v ollama:/root/.ollama -v open-webui:/app/backend/data \
  --name open-webui --restart always ghcr.io/open-webui/open-webui:ollama
```

別サーバーの Ollama / OpenAI API につなぐ（docker run のオプション）

```text
-e OLLAMA_BASE_URL=http://your-ollama-server:11434
-e OPENAI_API_KEY=your_secret_key
```

### Python で起動

```sh
DATA_DIR=~/.open-webui uvx --python 3.12 open-webui@latest serve
```
