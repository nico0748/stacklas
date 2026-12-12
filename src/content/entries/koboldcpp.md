---
name:
  en: KoboldCpp
aliases:
  - koboldcpp
  - KoboldAI Lite
  - kcpp
category:
  main: ai
  sub: local-inference
tags:
  - oss
  - gui
  - server
summary:
  ja: llama.cppベースで、GGUFモデルの実行とWeb UIを単一の実行ファイルにまとめたローカルAIツール（KoboldAI由来）。インストール不要でCPU/GPUで動き、小説・ロールプレイ向けUI、画像生成・音声認識・音声合成、OpenAI・Ollama互換APIを備える。偽の配布サイトがあるため公式GitHub Releasesから入手すること。AGPL-3.0。
  en: Run GGUF models easily with a KoboldAI UI. One file. Zero install.
useCases:
  - インストールせずに単一の実行ファイルでGGUFモデルを動かしたいとき
  - ローカルLLMで小説やロールプレイを書きたいとき
  - テキスト生成と画像生成・音声合成を1つのツールで扱いたいとき
links:
  website: https://koboldcpp.net/
  repo: https://github.com/LostRuins/koboldcpp
  docs: https://github.com/LostRuins/koboldcpp/wiki
sources:
  github: LostRuins/koboldcpp
platforms:
  - linux
  - macos
  - windows
languages:
  - cpp
  - python
relations:
  depends:
    - llama-cpp
  alternatives:
    - lm-studio
    - ollama
---

### ダウンロードして起動（Linux）

```sh
curl -fLo koboldcpp-linux-x64 https://github.com/LostRuins/koboldcpp/releases/latest/download/koboldcpp-linux-x64
chmod +x koboldcpp-linux-x64
./koboldcpp-linux-x64 --model /path/to/model.gguf
```

macOS（Apple Silicon）/ Windows

```sh
./koboldcpp-mac-arm64 --model /path/to/model.gguf
koboldcpp.exe --model "C:\Models\model.gguf"
```

### エンドポイント

```text
http://localhost:5001        KoboldAI Lite Web UI / KoboldCpp API
http://localhost:5001/v1     OpenAI 互換 API
http://localhost:5001/api    API ドキュメント
```

### オプション一覧

```sh
./koboldcpp-linux-x64 --help
```
