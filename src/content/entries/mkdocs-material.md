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
  ja: Python製SSGのMkDocs向けテーマで、Markdownから検索・タブ・注記ブロック付きのドキュメントサイトを作れる定番構成。開発チームが後継SSG「Zensical」へ移ったため2025年11月から保守モード（重大な修正のみ）で、MkDocs本体1.xもリリースが長く止まっている。既存サイトでは今も広く使われる。
  en: Documentation that simply works.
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
