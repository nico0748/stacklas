---
name:
  en: Composer
aliases:
  - composer.json
  - Packagist
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:composer/composer-original.svg
summary:
  ja: PHPの標準的な依存関係マネージャ。composer.jsonに依存を書き、Packagistから取得してcomposer.lockで固定し、PSR-4のオートローダを生成する。LaravelやSymfonyのプロジェクト作成にも使う。
  en: Dependency Manager for PHP.
useCases:
  - PHPプロジェクトの依存ライブラリをPackagistから導入したいとき
  - LaravelやSymfonyの新規プロジェクトを作成したいとき
  - PSR-4のオートローダで自作クラスを自動読み込みしたいとき
links:
  website: https://getcomposer.org/
  repo: https://github.com/composer/composer
  docs: https://getcomposer.org/doc/
sources:
  github: composer/composer
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  pairs:
    - laravel
---

### 依存関係

追加（開発用は --dev）

```sh
composer require monolog/monolog
composer require --dev phpunit/phpunit
```

composer.lock どおりに入れる / 更新する

```sh
composer install
composer update
```

更新可能なパッケージ・脆弱性の確認

```sh
composer outdated --direct
composer audit
```

### プロジェクト

新規作成 / オートローダの再生成

```sh
composer create-project laravel/laravel myapp
composer dump-autoload -o
```
