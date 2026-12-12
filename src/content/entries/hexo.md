---
name:
  en: Hexo
aliases:
  - hexo
  - hexo-cli
category:
  main: web
  sub: frontend
tags:
  - oss
  - cli
  - framework
icon: si:hexo
summary:
  ja: Node.js製のブログ向け静的サイトジェネレーター。Markdownで記事を書き、豊富なテーマとプラグインでサイトを生成してGitHub Pagesなどへデプロイできる。日本語・中国語圏の個人ブログや技術ブログで広く使われている。
  en: A fast, simple & powerful blog framework, powered by Node.js.
useCases:
  - Markdown で書いた技術ブログを GitHub Pages に公開したいとき
  - 豊富なテーマから選んで個人ブログを作りたいとき
  - Node.js 環境でブログ向けの静的サイトを生成したいとき
links:
  website: https://hexo.io/
  repo: https://github.com/hexojs/hexo
  docs: https://hexo.io/docs/
sources:
  github: hexojs/hexo
  npm: hexo
platforms:
  - linux
  - macos
  - windows
languages:
  - javascript
relations:
  depends:
    - nodejs
  alternatives:
    - hugo
    - jekyll
---

### ブログ作成

```sh
npm install -g hexo-cli
hexo init blog
cd blog
npm install
hexo server
```

### 記事・生成・デプロイ

```sh
hexo new "My First Post"
hexo generate
hexo clean
hexo deploy
```

`hexo deploy` の送り先は `_config.yml` の `deploy:` に書く（git なら hexo-deployer-git を入れる）
