---
name:
  en: PHP_CodeSniffer
aliases:
  - phpcs
  - phpcbf
  - squizlabs/php_codesniffer
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:php/php-original.svg
summary:
  ja: PHPのコーディング規約違反を検出するphpcsと、自動修正するphpcbfのセット。PSR-12やWordPress Coding Standardsなどで使われる。squizlabs版の終了後はPHPCSStandardsが開発を継続（Composerパッケージ名はsquizlabs/php_codesnifferのまま）。4.0でJavaScript・CSSの検査は廃止された。
  en: Tokenizes PHP files and detects violations of a defined set of coding standards.
useCases:
  - PHP のコードが PSR-12 などの規約に沿っているか検査したいとき
  - WordPress Coding Standards でテーマやプラグインを検査したいとき
  - 規約違反を phpcbf で自動修正したいとき
links:
  repo: https://github.com/PHPCSStandards/PHP_CodeSniffer
  docs: https://github.com/PHPCSStandards/PHP_CodeSniffer/wiki
sources:
  github: PHPCSStandards/PHP_CodeSniffer
platforms:
  - linux
  - macos
  - windows
languages:
  - php
---

### 導入

```sh
composer require --dev squizlabs/php_codesniffer
```

### よく使うコマンド

PSR-12 で検査

```sh
vendor/bin/phpcs --standard=PSR12 src
```

自動修正

```sh
vendor/bin/phpcbf --standard=PSR12 src
```

### 設定（phpcs.xml.dist）

```xml
<?xml version="1.0"?>
<ruleset name="Project">
    <file>src</file>
    <file>tests</file>
    <rule ref="PSR12"/>
</ruleset>
```
