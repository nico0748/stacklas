---
name:
  en: Jekyll
aliases:
  - jekyll
category:
  main: web
  sub: frontend
tags:
  - oss
  - cli
  - framework
icon: devicon:jekyll/jekyll-original.svg
summary:
  ja: Ruby製の静的サイトジェネレーター。MarkdownとLiquidテンプレートからブログやサイトを生成する。GitHub Pagesに標準で組み込まれているため、個人ブログやプロジェクトサイトで長く使われている。
  en: A blog-aware static site generator in Ruby.
useCases:
  - GitHub Pages で追加設定なしにブログを公開したいとき
  - Markdown と Liquid でプロジェクトサイトを作りたいとき
  - 既存の Jekyll 製サイトを保守したいとき
links:
  website: https://jekyllrb.com/
  repo: https://github.com/jekyll/jekyll
  docs: https://jekyllrb.com/docs/
sources:
  github: jekyll/jekyll
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
relations:
  pairs:
    - github-actions
---

### サイト作成

```sh
gem install jekyll bundler
jekyll new myblog
cd myblog
bundle exec jekyll serve
```

### ビルド・記事

本番ビルド（`_site/` に出力）

```sh
JEKYLL_ENV=production bundle exec jekyll build
```

記事は `_posts/YYYY-MM-DD-title.md` に置き、先頭に Front Matter を書く

```markdown
---
layout: post
title: "Hello Jekyll"
---
本文
```

下書きも含めて表示

```sh
bundle exec jekyll serve --drafts
```
