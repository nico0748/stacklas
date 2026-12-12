---
name:
  en: Coze
aliases:
  - Coze Studio
  - 扣子
category:
  main: automation
  sub: llm-app
tags:
  - saas
  - freemium
  - oss
  - self-hosted
  - gui
icon: si:coze
summary:
  ja: ByteDanceのAIエージェント開発プラットフォーム。プロンプト・ナレッジベース・プラグイン・ワークフローをGUIで組み合わせてエージェントを作り、API・SDK・各種チャネルに公開できる。クラウド版（coze.com、中国向けは扣子）に加え、2025年にコアが Coze Studio としてApache-2.0で公開され、Dockerでセルフホストできる。
  en: AI agent development platform with all-in-one visual tools.
useCases:
  - GUIでプラグインやワークフローを組み合わせてAIボットを作りたいとき
  - Coze Studioでエージェント開発基盤をセルフホストしたいとき
  - 作ったエージェントをAPIや各種チャネルに公開したいとき
links:
  website: https://www.coze.com/
  repo: https://github.com/coze-dev/coze-studio
  docs: https://github.com/coze-dev/coze-studio/wiki
sources:
  github: coze-dev/coze-studio
platforms:
  - web
  - linux
  - macos
languages:
  - go
  - typescript
relations:
  depends:
    - docker
  alternatives:
    - dify
---

### Coze Studio をセルフホスト

macOS・Linux は make で起動（Windows は .env をコピーして docker compose）

```sh
git clone https://github.com/coze-dev/coze-studio.git
cd coze-studio
make web
```

```sh
cp ./docker/.env.example ./docker/.env
docker compose -f ./docker/docker-compose.yml up
```

http://localhost:8888/sign でアカウント登録 → http://localhost:8888/admin/#model-management でモデルを追加。公開ネットワークに置く場合はアカウント登録やコードノードの実行環境などのリスクを確認する

### クラウド版の Chat API

```sh
curl -X POST https://api.coze.com/v3/chat \
  -H "Authorization: Bearer $COZE_API_TOKEN" -H 'Content-Type: application/json' \
  -d '{"bot_id":"7340000000000000000","user_id":"u1","stream":false,
       "additional_messages":[{"role":"user","content":"こんにちは","content_type":"text"}]}'
```
