---
name:
  en: PHP_CodeSniffer
aliases:
  - phpcs
  - phpcbf
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
icon: devicon:php/php-original.svg
summary:
  ja: PHP・JavaScript・CSSのコーディング規約違反を検出するphpcsと、自動修正するphpcbfのセット。PSR-12などの規約や、WordPress Coding Standardsなどのコミュニティ規約で使われる。元のsquizlabs版は終了し、PHPCSStandardsが開発を引き継いでいる（Composerパッケージ名はsquizlabs/php_codesnifferのまま）。
  en: Tokenizes PHP files and detects violations of a defined set of coding standards.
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
