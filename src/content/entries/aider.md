---
name:
  en: Aider
aliases:
  - aider-chat
category:
  main: ai
  sub: coding-agent
tags:
  - oss
  - cli
summary:
  ja: ターミナルで動くAIペアプログラミングツールの草分け（Python製、Apache-2.0）。リポジトリ全体のマップを作って文脈に使い、変更をわかりやすいメッセージで自動コミットするので git で簡単に取り消せる。LiteLLM経由でClaude・GPT・Gemini・DeepSeek・ローカルモデルなどほぼ任意のLLMを使え、エディタのコメントを拾うwatchモードもある。2026年は開発ペースが落ちている。
  en: AI pair programming in your terminal.
useCases:
  - ターミナルでAIに編集させ変更をgitコミット単位で取り消せるようにしたいとき
  - ローカルモデルを含む好きなLLMでペアプログラミングしたいとき
  - エディタにコメントを書くだけでAIに修正を頼みたいとき
links:
  website: https://aider.chat/
  repo: https://github.com/Aider-AI/aider
  docs: https://aider.chat/docs/
sources:
  github: Aider-AI/aider
  pypi: aider-chat
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - litellm
  alternatives:
    - claude-code
    - openai-codex
  pairs:
    - git
---

### インストールと起動

インストーラー経由で導入

```sh
python -m pip install aider-install
aider-install
```

モデルと API キーを指定して起動

```sh
cd /path/to/repo
aider --model sonnet --api-key anthropic=<key>
aider --model o3 --api-key openai=<key>
```

### チャット内コマンド

ファイルを文脈に追加 / 外す / 直前の変更を取り消す

```text
/add src/app.py
/drop src/app.py
/undo
```

質問だけ / 設計役と実装役に分けて編集 / テストを実行して修正

```text
/ask この関数の役割は？
/architect 認証処理をミドルウェアに分離して
/test pytest -q
```

### エディタ連携

コード中の `AI!` / `AI?` コメントを監視して反応する

```sh
aider --watch-files
```
