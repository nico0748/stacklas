---
name:
  en: Rector
aliases:
  - rector
  - RectorPHP
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:php/php-original.svg
summary:
  ja: PHPコードを自動でリファクタリング・アップグレードするツール。PHPのバージョンアップやLaravel・Symfony・PHPUnitの移行に必要な書き換え、デッドコード削除などをルールセットで一括適用する。開発元は有料の移行支援も提供している。
  en: Instant upgrades and automated refactoring of any PHP code.
links:
  website: https://getrector.com/
  repo: https://github.com/rectorphp/rector
  docs: https://getrector.com/documentation
sources:
  github: rectorphp/rector
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  pairs:
    - phpstan
---

### 導入

```sh
composer require rector/rector --dev
```

### よく使うコマンド

変更内容を差分で確認

```sh
vendor/bin/rector process --dry-run
```

書き換えを適用

```sh
vendor/bin/rector process
```

### 設定（rector.php）

```php
<?php

use Rector\Config\RectorConfig;

return RectorConfig::configure()
    ->withPaths([__DIR__ . '/src', __DIR__ . '/tests'])
    ->withPhpSets()
    ->withPreparedSets(deadCode: true, codeQuality: true);
```
