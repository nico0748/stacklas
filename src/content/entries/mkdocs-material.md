---
name:
  en: Material for MkDocs
aliases:
  - mkdocs
  - mkdocs-material
category:
  main: web
  sub: frontend
tags:
  - oss
  - cli
icon: si:materialformkdocs
summary:
  ja: Python製SSG・MkDocs向けのテーマで、Markdownから検索・タブ・注記ブロック付きのドキュメントサイトを作れる定番構成。開発チームは後継の「Zensical」に移っており、2027年5月5日にEOL（それまでは重大な修正とセキュリティ更新のみ）。
  en: Documentation that simply works.
useCases:
  - Markdown で検索付きのドキュメントサイトを作りたいとき
  - Python プロジェクトのドキュメントを手軽に公開したいとき
  - 既存の MkDocs サイトの後継ツールへの移行を検討したいとき
links:
  website: https://squidfunk.github.io/mkdocs-material/
  repo: https://github.com/squidfunk/mkdocs-material
  docs: https://squidfunk.github.io/mkdocs-material/getting-started/
sources:
  github: squidfunk/mkdocs-material
  pypi: mkdocs-material
platforms:
  - linux
  - macos
  - windows
languages:
  - python
relations:
  depends:
    - python
  alternatives:
    - sphinx
    - docusaurus
---

### セットアップ

```sh
pip install mkdocs-material
mkdocs new .
```

`mkdocs.yml` でテーマを指定

```yaml
site_name: My Docs
theme:
  name: material
  features:
    - navigation.tabs
    - content.code.copy
```

### 開発・ビルド・公開

```sh
mkdocs serve
mkdocs build
mkdocs gh-deploy
```
