---
name:
  en: LobeHub
aliases:
  - LobeChat
  - Lobe Chat
category:
  main: ai
  sub: chat-ui
tags:
  - self-hosted
  - saas
  - freemium
  - gui
summary:
  ja: 旧 LobeChat。多数の LLM プロバイダーに対応した AI チャット／エージェントのワークスペースで、エージェントマーケット、ナレッジベース（RAG）、MCP プラグイン、画像生成、マルチユーザーを備え、デザイン性の高い UI が特徴。クラウド版のほか Docker Compose でセルフホストできる。ライセンスは Apache-2.0 をベースに条件を加えた LobeHub Community License。
  en: Modern AI chat and agent workspace that supports many LLM providers.
useCases:
  - 見た目の良いAIチャットワークスペースをチームで使いたいとき
  - エージェントマーケットから用途別のアシスタントを探して使いたいとき
  - Docker ComposeでマルチユーザーのAIチャットをセルフホストしたいとき
links:
  website: https://lobehub.com/
  repo: https://github.com/lobehub/lobehub
  docs: https://lobehub.com/docs
sources:
  github: lobehub/lobehub
license: LobeHub Community License
platforms:
  - web
  - linux
  - macos
  - windows
languages:
  - typescript
relations:
  depends:
    - docker
  alternatives:
    - open-webui
    - librechat
---

### Docker Compose でセルフホスト

PostgreSQL・Redis・ファイルストレージ・検索込みの構成を対話式に生成して起動（Linux・macOS、Windows は WSL 2）

```sh
mkdir lobehub && cd lobehub
bash <(curl -fsSL https://lobe.li/setup.sh) -l en
docker compose up -d
```

http://localhost:3210 を開く

### 基本の使い方

1. 設定 → AI サービスプロバイダーで OpenAI・Anthropic・Ollama などの API キーやエンドポイントを登録
2. エージェントを作成するか、マーケットから追加してシステムプロンプト・モデルを設定
3. ナレッジベースにファイルを入れて会話に紐付け、プラグイン（MCP）でツールを追加
