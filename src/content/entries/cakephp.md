---
name:
  en: CakePHP
aliases:
  - cake
  - bin/cake
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: devicon:cakephp/cakephp-original.svg
summary:
  ja: Railsに影響を受けた「設定より規約」のPHP製MVCフレームワーク。bakeによるコード生成、ORM、マイグレーションを備える。日本では古くから受託開発や業務システムで採用例が多く、日本語の情報も豊富。
  en: The rapid development PHP framework.
useCases:
  - 既存の CakePHP の業務システムを保守・改修するとき
  - 規約に沿って bake で CRUD 画面を素早く作りたいとき
  - 日本語の情報が多い PHP フレームワークを使いたいとき
links:
  website: https://cakephp.org/
  repo: https://github.com/cakephp/cakephp
  docs: https://book.cakephp.org/5/
sources:
  github: cakephp/cakephp
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  alternatives:
    - laravel
    - symfony
---

### プロジェクト作成

```sh
composer create-project --prefer-dist cakephp/app:~5.0 my_app_name
cd my_app_name
bin/cake server
```

### bake でコード生成

テーブルから Model / Controller / Template を一括生成

```sh
bin/cake bake all Articles
```

マイグレーション

```sh
bin/cake bake migration CreateArticles title:string body:text
bin/cake migrations migrate
```
