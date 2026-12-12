---
name:
  en: Hugo
aliases:
  - gohugo
  - hugo
category:
  main: web
  sub: frontend
tags:
  - oss
  - cli
  - framework
icon: devicon:hugo/hugo-original.svg
summary:
  ja: Go製の高速な静的サイトジェネレーター。単一バイナリで動き、数千ページでも数秒でビルドできる。Markdown・Goテンプレート・テーマで、ブログ・ドキュメント・企業サイトまで幅広く使われる。
  en: The world's fastest framework for building websites.
useCases:
  - 数千ページ規模の静的サイトを高速にビルドしたいとき
  - 依存パッケージなしの単一バイナリでブログを作りたいとき
  - Jekyll よりビルドが速い静的サイトジェネレーターを使いたいとき
links:
  website: https://gohugo.io/
  repo: https://github.com/gohugoio/hugo
  docs: https://gohugo.io/documentation/
sources:
  github: gohugoio/hugo
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - jekyll
    - astro
---

### サイト作成

```sh
brew install hugo
hugo new site quickstart
cd quickstart
```

テーマを追加（git サブモジュール）

```sh
git init
git submodule add https://github.com/theNewDynamic/gohugo-theme-ananke.git themes/ananke
echo "theme = 'ananke'" >> hugo.toml
```

### 記事・開発サーバー・ビルド

```sh
hugo new content content/posts/my-first-post.md
hugo server --buildDrafts
```

本番ビルド（`public/` に出力）

```sh
hugo --minify
```
