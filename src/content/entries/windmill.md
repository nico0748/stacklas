---
name:
  en: Windmill
aliases:
  - wmill
category:
  main: automation
  sub: workflow
tags:
  - oss
  - self-hosted
  - saas
  - freemium
  - cli
summary:
  ja: Python・TypeScript・Go・Bash・SQL などのスクリプトを、そのまま Web UI・API・スケジュールジョブ・ワークフローにできる開発者向け自動化基盤。Rust 製で高速。コアは AGPLv3（一部 Apache-2.0）、エンタープライズ機能は商用。
  en: Open-source developer platform for scripts, workflows and internal UIs.
useCases:
  - 手持ちの Python スクリプトを社内ツールとして公開したいとき
  - スクリプトを組み合わせたワークフローやバッチをセルフホストで回したいとき
  - スクリプトから入力フォーム付きの簡単な Web UI を作りたいとき
links:
  website: https://www.windmill.dev/
  repo: https://github.com/windmill-labs/windmill
  docs: https://www.windmill.dev/docs/intro
sources:
  github: windmill-labs/windmill
  npm: windmill-cli
  versionFrom: github
license: AGPL-3.0 / Apache-2.0
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - rust
  - typescript
  - python
  - go
  - shell
  - sql
relations:
  alternatives:
    - airflow
    - pipedream
---

### セルフホスト（Docker Compose）

公式の compose 一式を取得して起動

```sh
curl https://raw.githubusercontent.com/windmill-labs/windmill/main/docker-compose.yml -o docker-compose.yml
curl https://raw.githubusercontent.com/windmill-labs/windmill/main/Caddyfile -o Caddyfile
curl https://raw.githubusercontent.com/windmill-labs/windmill/main/.env -o .env
docker compose up -d
```

### スクリプト（Python）

main の引数がそのまま UI のフォームと API の入力になる

```python
def main(name: str, count: int = 1):
    return {"greeting": f"Hello {name}", "count": count}
```

### CLI（wmill）でローカル開発

ワークスペースをローカルと同期

```sh
npm install -g windmill-cli
wmill workspace add myws myws https://app.windmill.dev
wmill sync pull
wmill sync push
```
