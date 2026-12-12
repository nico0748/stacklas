---
name:
  en: llamafile
aliases:
  - llamafile
  - whisperfile
  - Mozilla llamafile
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - cli
summary:
  ja: LLMを重みごと単一の実行ファイルにして配布・実行するツール。llama.cppとCosmopolitan Libcにより同じファイルがLinux・macOS・Windows・BSDで動き、TUIチャット・Web UI・OpenAI互換APIを提供する。Mozilla.aiが開発（旧 Mozilla-Ocho/llamafile）。Windowsは4GB超の実行ファイル不可。Apache-2.0。
  en: Distribute and run LLMs with a single file.
useCases:
  - モデルを1つの実行ファイルにして配布したいとき
  - OSを問わず同じファイルでローカルLLMを動かしたいとき
  - 環境構築なしでローカルLLMのWeb UIを立ち上げたいとき
links:
  website: https://docs.mozilla.ai/llamafile
  repo: https://github.com/mozilla-ai/llamafile
  docs: https://docs.mozilla.ai/llamafile/getting-started/quickstart
sources:
  github: mozilla-ai/llamafile
platforms:
  - linux
  - macos
  - windows
languages:
  - c
  - cpp
relations:
  depends:
    - llama-cpp
  alternatives:
    - ollama
    - koboldcpp
---

### 配布済み llamafile を実行

ダウンロードして実行権限を付けるだけ（Windows は拡張子 .exe に変更）

```sh
curl -LO https://huggingface.co/mozilla-ai/llamafile_0.10/resolve/main/Qwen3.5-0.8B-Q8_0.llamafile
chmod +x Qwen3.5-0.8B-Q8_0.llamafile
./Qwen3.5-0.8B-Q8_0.llamafile
```

### 外部の重みで実行

4GB を超えるモデル（Windows）などは llamafile 本体をリリースから入手して GGUF を指定する

```sh
./llamafile -m model.gguf
```

### サーバーモードで起動

TUI チャットの代わりに llama.cpp サーバー（Web UI と OpenAI 互換 API、既定は 127.0.0.1:8080）だけを起動する

```sh
./llamafile -m model.gguf --server
```
