---
name:
  en: Promptfoo
aliases:
  - promptfoo
  - promptfooconfig.yaml
category:
  main: observability
  sub: llm-observability
tags:
  - oss
  - cli
  - library
summary:
  ja: プロンプト・RAG・エージェントの評価（Evals）とレッドチーミングを行う CLI／ライブラリ。YAML にプロンプト・モデル・テストケース・アサーションを書いて複数モデルの出力を並べて比較し、CI に組み込める。プロンプトインジェクションや情報漏えいなどを探す脆弱性スキャン（red team）も備える。2026 年 3 月に OpenAI が買収を発表したが、MIT ライセンスの OSS として継続している。
  en: Test your prompts, agents, and RAGs. Red teaming, pentesting, and vulnerability scanning for AI.
useCases:
  - 複数のLLMで同じプロンプトの出力を並べて比較したいとき
  - プロンプト変更による品質低下をCIで検出したいとき
  - 自社のLLMアプリのプロンプトインジェクション耐性を診断したいとき
links:
  website: https://www.promptfoo.dev/
  repo: https://github.com/promptfoo/promptfoo
  docs: https://www.promptfoo.dev/docs/intro/
sources:
  github: promptfoo/promptfoo
  npm: promptfoo
platforms:
  - linux
  - macos
  - windows
languages:
  - typescript
  - yaml
relations:
  pairs:
    - github-actions
---

### はじめる

```sh
npx promptfoo@latest init --example getting-started
cd getting-started
npx promptfoo@latest eval    # テストを実行
npx promptfoo@latest view    # 結果をブラウザで比較
```

`npm install -g promptfoo`・`brew install promptfoo`・`pip install promptfoo` でも入る

### promptfooconfig.yaml

```yaml
description: 翻訳プロンプトの比較
prompts:
  - "Translate the following text to French: {{input}}"
providers:
  - openai:gpt-4.1-mini
  - ollama:chat:llama3.2
tests:
  - vars:
      input: Hello, world
    assert:
      - type: icontains
        value: bonjour
      - type: llm-rubric
        value: The translation is natural and polite
```

### レッドチーミング

```sh
npx promptfoo@latest redteam init     # 対象と攻撃プラグインを対話的に設定
npx promptfoo@latest redteam run      # 攻撃プロンプトを生成して実行
npx promptfoo@latest redteam report   # 結果レポートを表示
```
