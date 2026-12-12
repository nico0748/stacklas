---
name:
  en: Drupal
aliases:
  - drupal
  - drush
category:
  main: web
  sub: backend
tags:
  - oss
  - self-hosted
  - cli
icon: devicon:drupal/drupal-original.svg
summary:
  ja: PHP製のエンタープライズ向けCMS。柔軟なコンテンツモデル・権限管理・多言語対応に強く、政府機関・大学・大規模サイトで使われる。Symfonyのコンポーネントの上に作られ、JSON:APIでヘッドレスCMSとしても使える。GPLv2以降。
  en: An open source content management platform.
links:
  website: https://www.drupal.org/
  repo: https://github.com/drupal/drupal
  docs: https://www.drupal.org/docs
sources:
  github: drupal/drupal
  endoflife: drupal
  versionFrom: endoflife
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  depends:
    - symfony
  alternatives:
    - wordpress
---

### プロジェクト作成

```sh
composer create-project drupal/recommended-project my_site
cd my_site
composer require drush/drush
```

### Drush

サイトのインストール / キャッシュクリア / DB 更新

```sh
vendor/bin/drush site:install standard --account-name=admin --account-pass=change-me
vendor/bin/drush cache:rebuild
vendor/bin/drush updatedb
```

モジュールを追加して有効化

```sh
composer require drupal/pathauto
vendor/bin/drush pm:install pathauto
```
