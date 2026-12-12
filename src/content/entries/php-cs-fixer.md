---
name:
  en: PHP CS Fixer
aliases:
  - php-cs-fixer
  - PHP Coding Standards Fixer
  - friendsofphp/php-cs-fixer
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: PHPのコーディング規約違反を自動修正するフォーマッタ。PSR-12やPER-CS、Symfonyなどのルールセットを組み合わせて設定する。Laravel標準のLaravel Pintも内部でこれを使っている。
  en: A tool to automatically fix PHP Coding Standards issues.
useCases:
  - PHP のコードを PSR-12 や PER-CS に自動で整形したいとき
  - Symfony のルールセットでコードスタイルを揃えたいとき
  - ルールを細かく組み合わせて独自の PHP 規約を作りたいとき
links:
  website: https://cs.symfony.com/
  repo: https://github.com/PHP-CS-Fixer/PHP-CS-Fixer
sources:
  github: PHP-CS-Fixer/PHP-CS-Fixer
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  alternatives:
    - php-codesniffer
  pairs:
    - phpstan
---

### 導入

```sh
composer require --dev friendsofphp/php-cs-fixer
```

### よく使うコマンド

整形

```sh
vendor/bin/php-cs-fixer fix
```

変更せずに差分だけ確認（CI 向け）

```sh
vendor/bin/php-cs-fixer fix --dry-run --diff
```

### 設定（.php-cs-fixer.dist.php）

```php
<?php

$finder = (new PhpCsFixer\Finder())
    ->in(__DIR__ . '/src');

return (new PhpCsFixer\Config())
    ->setRules([
        '@PER-CS' => true,
    ])
    ->setFinder($finder);
```
