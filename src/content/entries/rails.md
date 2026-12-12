---
name:
  en: Ruby on Rails
aliases:
  - rails
  - ror
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: si:rubyonrails
summary:
  ja: Ruby製のフルスタックWebフレームワーク。「設定より規約」でMVC・ORM（Active Record）・マイグレーション・ジョブ・WebSocketまで揃い、Hotwire（Turbo/Stimulus）でSPAなしの対話的UIを作れる。8系ではKamalによるデプロイやSolid Queue/Cacheが標準。
  en: Web-application framework that includes everything needed to create database-backed web applications.
useCases:
  - 少人数で Web サービスを素早く立ち上げたいとき
  - Hotwire で SPA を作らずに対話的な画面を作りたいとき
  - Kamal で自前のサーバーへ Rails アプリをデプロイしたいとき
links:
  website: https://rubyonrails.org/
  repo: https://github.com/rails/rails
  docs: https://guides.rubyonrails.org/
sources:
  github: rails/rails
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
relations:
  alternatives:
    - django
    - laravel
  pairs:
    - postgresql
---

### プロジェクト作成

インストールして新規作成・起動

```sh
gem install rails
rails new my-app --database=postgresql
cd my-app
bin/rails server
```

### 生成とマイグレーション

CRUD 一式（モデル・コントローラー・ビュー・マイグレーション）を生成

```sh
bin/rails generate scaffold Post title:string body:text
bin/rails db:migrate
```

ルート一覧 / コンソール

```sh
bin/rails routes
bin/rails console
```

### テスト

```sh
bin/rails test
```
