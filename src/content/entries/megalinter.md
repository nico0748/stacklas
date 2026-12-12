---
name:
  en: MegaLinter
aliases:
  - mega-linter
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: OX Security製の、50以上の言語・形式に対応する100種類超のLinter・フォーマッタ・セキュリティスキャナをまとめて実行するツール。GitHub Actions・GitLab CI・Azure Pipelinesなどで動き、自動修正やレポート出力、言語別の軽量イメージ（フレーバー）を備える。AGPL-3.0ライセンス。
  en: Analyzes 50+ languages, 22 formats, 21 tooling formats, excessive copy-pastes, spelling mistakes and security issues in your repository sources.
useCases:
  - 多言語のリポジトリに一括で Linter やセキュリティスキャンを導入したいとき
  - GitLab CI など GitHub 以外の CI でも同じ Lint を回したいとき
  - 言語別の軽量イメージで CI の実行時間を抑えたいとき
links:
  website: https://megalinter.io/
  repo: https://github.com/oxsecurity/megalinter
sources:
  github: oxsecurity/megalinter
  npm: mega-linter-runner
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - docker
  pairs:
    - github-actions
---

### よく使うコマンド

設定ファイルと CI ワークフローを対話的に生成

```sh
npx mega-linter-runner --install
```

ローカルで実行（Docker が必要）

```sh
npx mega-linter-runner --flavor javascript
```

自動修正も適用

```sh
npx mega-linter-runner --fix
```

### 設定（.mega-linter.yml）

```yaml
APPLY_FIXES: all
ENABLE:
  - PYTHON
  - YAML
  - MARKDOWN
DISABLE_LINTERS:
  - SPELL_CSPELL
```
