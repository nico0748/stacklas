---
name:
  en: Junie
aliases:
  - JetBrains Junie
  - Junie CLI
category:
  main: ai
  sub: coding-agent
tags:
  - cli
  - paid
summary:
  ja: JetBrains製のコーディングエージェント。当初はIntelliJ系IDEのプラグインだったが、2026年3月にLLMを選ばないJunie CLI（ベータ）を公開し、現在はCLIを土台にターミナル・IDE・CI/CD・GitHub/GitLabで動く。JetBrains AIのクレジットで使うほか、Anthropic・OpenAI・Google・xAI・OpenRouterなどの自前のAPIキーや、LiteLLM・Ollama経由のローカルモデルも使える。プラン・デバッグ・コードレビューなどのモードを持ち、JetBrains Airの各画面からも使える。プロプライエタリ。
  en: An LLM-agnostic coding agent built for real-world development, by JetBrains.
useCases:
  - JetBrains IDEに組み込まれたコーディングエージェントを使いたいとき
  - JetBrains AIのクレジットか自前のAPIキーでエージェントを動かしたいとき
  - CI/CDやGitHub・GitLab上でAIにコードレビューさせたいとき
links:
  website: https://junie.jetbrains.com/
  repo: https://github.com/JetBrains/junie
  docs: https://junie.jetbrains.com/docs/junie-cli.html
license: Proprietary
platforms:
  - linux
  - macos
  - windows
relations:
  alternatives:
    - claude-code
    - openai-codex
---

### インストール

macOS / Linux

```sh
curl -fsSL https://junie.jetbrains.com/install.sh | bash
```

Homebrew / npm

```sh
brew tap JetBrains/junie
brew install junie
npm install -g @jetbrains/junie
```

### 起動

プロジェクトで起動（JetBrains アカウント・Junie API キー・BYOK のいずれかで認証）

```sh
junie
```

別の更新チャネルの最新ビルドを1回だけ使う

```sh
junie --eap
junie --nightly
```
