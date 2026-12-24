---
name:
  en: Sinatra
aliases:
  - sinatra
category:
  main: web
  sub: backend
tags:
  - oss
  - library
summary:
  ja: Rubyで小さなWebアプリやAPIを数行で書けるDSL。Rackの上で動き、ルートとブロックを書くだけで始められるため、Railsほどの機能が要らないAPI・管理ツール・プロトタイプで使われる。多くの言語の軽量フレームワーク（Express・Flaskなど）に影響を与えた。
  en: Classy web-development dressed in a DSL.
useCases:
  - Ruby で数行の小さな API や Webhook の受け口を作りたいとき
  - Rails ほどの機能が要らない社内向け管理ツールを作りたいとき
  - Ruby で Web アプリのプロトタイプを素早く試したいとき
links:
  website: https://sinatrarb.com/
  repo: https://github.com/sinatra/sinatra
  docs: https://sinatrarb.com/intro.html
sources:
  github: sinatra/sinatra
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
relations:
  alternatives:
    - rails
---

### インストール

```sh
gem install sinatra rackup puma
```

### アプリ

`app.rb`

```ruby
require 'sinatra'
require 'json'

get '/' do
  'Hello world!'
end

get '/hello/:name' do
  content_type :json
  { message: "Hello #{params['name']}!" }.to_json
end
```

### 起動

`http://localhost:4567` で待ち受ける

```sh
ruby app.rb
```
