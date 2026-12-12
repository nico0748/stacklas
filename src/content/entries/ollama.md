---
name:
  en: Ollama
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - cli
icon: devicon:ollama/ollama-original.svg
summary:
  ja: ローカルでLLMを手軽に実行するツール。モデルの取得・実行・APIサーバーをコマンド1つで扱える。
  en: Run large language models locally.
useCases:
  - コマンド1つでローカルLLMを取得して実行したいとき
  - 手元のモデルをAPIサーバーとして開発中のアプリから呼びたいとき
  - 社外にデータを出さずにLLMを試したいとき
links:
  website: https://ollama.com/
  repo: https://github.com/ollama/ollama
  docs: https://docs.ollama.com/
sources:
  github: ollama/ollama
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  depends:
    - llama-cpp
  alternatives:
    - vllm
---

### よく使うコマンド

モデルを実行（初回は自動ダウンロード）

```sh
ollama run llama3.2
```

モデル一覧 / 削除

```sh
ollama list
ollama rm llama3.2
```

APIサーバー（:11434）

```sh
ollama serve
```

APIを呼ぶ

```sh
curl http://localhost:11434/api/generate -d '{"model":"llama3.2","prompt":"Hello"}'
```
