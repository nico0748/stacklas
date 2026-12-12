---
name:
  en: PHP
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:php/php-original.svg
summary:
  ja: Web 開発のために生まれたサーバーサイドのスクリプト言語。WordPress や Laravel、Symfony などで今も多くの Web サイトを支えている。2025年11月の 8.5 でパイプ演算子 |> が入り、2026年11月の 8.6 では部分適用（Partial Function Application）と clamp() 関数が加わった。
  en: Popular general-purpose scripting language especially suited to web development.
useCases:
  - WordPressのテーマやプラグインを作りたいとき
  - LaravelやSymfonyでWebアプリを作りたいとき
  - レンタルサーバーなどで手軽にサーバーサイドの処理を動かしたいとき
links:
  website: https://www.php.net/
  repo: https://github.com/php/php-src
  docs: https://www.php.net/manual/ja/
sources:
  github: php/php-src
  endoflife: php
  versionFrom: endoflife
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  pairs:
    - composer
    - laravel
    - symfony
    - phpstan
    - php-cs-fixer
  alternatives:
    - python
    - ruby
---

### 実行と開発用サーバー

バージョン確認とスクリプトの実行

```sh
php -v
php hello.php
```

1 行だけ実行・構文チェック

```sh
php -r 'echo PHP_VERSION, PHP_EOL;'
php -l src/App.php
```

カレントディレクトリを開発用 Web サーバーで配信（本番では使わない）

```sh
php -S localhost:8000
php -S localhost:8000 -t public   # public/ をドキュメントルートにする
```

対話モード

```sh
php -a
```

### Composer で依存を管理

```sh
composer init
composer require guzzlehttp/guzzle
composer require --dev phpunit/phpunit
composer install            # composer.lock どおりに入れる
composer dump-autoload      # オートローダーを作り直す
vendor/bin/phpunit
```

### 設定と拡張モジュール

読み込まれている php.ini と拡張の一覧

```sh
php --ini
php -m
php -i | grep memory_limit
```

設定を一時的に上書きして実行

```sh
php -d memory_limit=512M -d display_errors=1 script.php
```
