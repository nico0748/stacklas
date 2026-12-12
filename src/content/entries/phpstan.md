---
name:
  en: PHPStan
aliases:
  - phpstan
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: PHPの定番静的解析ツール。コードを実行せずに型の不整合や存在しないメソッド呼び出しなどを検出し、レベル（0〜10）で厳しさを段階的に上げられる。ベースライン機能で既存コードにも導入しやすく、Laravel向け拡張Larastanも広く使われる。有料のPHPStan Proもある。
  en: PHP Static Analysis Tool - discover bugs in your code without running it.
useCases:
  - PHP コードを実行せずに型の不整合や未定義メソッドを見つけたいとき
  - レガシーな PHP プロジェクトにベースライン付きで静的解析を導入したいとき
  - Larastan で Laravel アプリの型チェックをしたいとき
links:
  website: https://phpstan.org/
  repo: https://github.com/phpstan/phpstan
  docs: https://phpstan.org/user-guide/getting-started
sources:
  github: phpstan/phpstan
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  alternatives:
    - psalm
---

### 導入

```sh
composer require --dev phpstan/phpstan
```

### よく使うコマンド

レベルを指定して解析

```sh
vendor/bin/phpstan analyse src --level 6
```

今あるエラーをベースライン（phpstan-baseline.neon）に記録

```sh
vendor/bin/phpstan analyse --generate-baseline
```

### 設定（phpstan.neon）

```yaml
includes:
    - phpstan-baseline.neon

parameters:
    level: 6
    paths:
        - src
        - tests
```
