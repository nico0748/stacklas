---
name:
  en: SillyTavern
aliases:
  - ST
  - TavernAI
category:
  main: ai
  sub: chat-ui
tags:
  - oss
  - self-hosted
  - gui
summary:
  ja: キャラクターとのロールプレイ・創作チャットに特化したローカル実行のLLMフロントエンド（Node.js製、AGPL-3.0）。TavernAIのフォークで、キャラクターカード、ワールド情報（Lorebook）、グループチャット、プロンプトの細かな制御、拡張機能を備え、KoboldCpp・text-generation-webui・Ollamaなどのローカル推論とOpenAI・Claude・Gemini・OpenRouterなどのAPIの両方につながる。
  en: LLM frontend for power users.
useCases:
  - キャラクターカードを使ってLLMとロールプレイチャットをしたいとき
  - ワールド情報を設定して長編の創作チャットを続けたいとき
  - ローカル推論とクラウドAPIを切り替えながら創作したいとき
links:
  website: https://sillytavern.app/
  repo: https://github.com/SillyTavern/SillyTavern
  docs: https://docs.sillytavern.app/
sources:
  github: SillyTavern/SillyTavern
platforms:
  - linux
  - macos
  - windows
  - android
languages:
  - javascript
relations:
  depends:
    - nodejs
  pairs:
    - koboldcpp
    - textgen
    - ollama
---

### インストールと起動

release ブランチを取得して起動スクリプトを実行（Windows は Start.bat）。既定で http://localhost:8000

```sh
git clone https://github.com/SillyTavern/SillyTavern -b release
cd SillyTavern
./start.sh
```

### 更新

```sh
cd SillyTavern
git pull
```
