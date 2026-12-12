---
name:
  en: AnythingLLM
aliases:
  - anything-llm
  - Mintplex Labs AnythingLLM
category:
  main: ai
  sub: chat-ui
tags:
  - oss
  - gui
  - self-hosted
summary:
  ja: ドキュメントとのチャット（RAG）とAIエージェントをまとめたオールインワンのAIアプリ。デスクトップ版とDocker版があり、内蔵のllama.cppエンジンやOllama・LM Studio・OpenAI・Anthropicなど多数のLLMにつなげ、埋め込みとベクトルDB（既定はLanceDB）を同梱して設定なしで動く。マルチユーザー・権限管理・埋め込みチャットウィジェットはDocker版のみ。Mintplex Labs製、MIT。
  en: The all-in-one AI app you were looking for.
useCases:
  - 社内文書を読み込ませて質問できるチャット環境を手早く作りたいとき
  - ベクトルDBを別途用意せずにローカルでRAGを試したいとき
  - 自社サイトにドキュメント回答用のチャットウィジェットを埋め込みたいとき
links:
  website: https://anythingllm.com
  repo: https://github.com/Mintplex-Labs/anything-llm
  docs: https://docs.anythingllm.com
sources:
  github: Mintplex-Labs/anything-llm
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - javascript
relations:
  alternatives:
    - open-webui
    - dify
  pairs:
    - ollama
    - lancedb
---

### Docker で起動

データを $HOME/anythingllm に永続化して起動し、http://localhost:3001 を開く

```sh
export STORAGE_LOCATION=$HOME/anythingllm && \
mkdir -p $STORAGE_LOCATION && \
touch "$STORAGE_LOCATION/.env" && \
docker run -d --rm -p 3001:3001 \
--cap-add SYS_ADMIN \
-v ${STORAGE_LOCATION}:/app/server/storage \
-v ${STORAGE_LOCATION}/.env:/app/server/.env \
-e STORAGE_DIR="/app/server/storage" \
mintplexlabs/anythingllm
```

### ホストのローカル LLM につなぐ

コンテナからホストの Ollama などへは localhost ではなく host.docker.internal を使う（Linux は --add-host が必要）

```text
# Linux: 上の docker run に次のオプションを追加
--add-host=host.docker.internal:host-gateway
# LLM 設定の Ollama Base URL
http://host.docker.internal:11434
```

### テレメトリを無効化

.env に設定する（アプリ内のサイドバー > Privacy からも可）

```sh
echo 'DISABLE_TELEMETRY="true"' >> "$STORAGE_LOCATION/.env"
```
