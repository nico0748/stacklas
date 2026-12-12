---
name:
  en: Psalm
aliases:
  - psalter
  - vimeo/psalm
category:
  main: devtools
  sub: lint-format
tags:
  - oss
  - cli
summary:
  ja: Vimeo発のPHP向け静的解析ツール。型の誤りの検出に加え、ユーザー入力がSQLなどに流れ込む経路を追うテイント解析や、型注釈を自動で書き足すPsalterを備える。PHPStanと並ぶPHPの二大静的解析ツールの一つ。
  en: A static analysis tool for finding errors in PHP applications.
useCases:
  - ユーザー入力が SQL などに流れ込む経路をテイント解析で追いたいとき
  - PHP の型の誤りを静的に検出したいとき
  - Psalter で既存の PHP コードに型注釈を自動で足したいとき
links:
  website: https://psalm.dev/
  repo: https://github.com/vimeo/psalm
  docs: https://psalm.dev/docs/
sources:
  github: vimeo/psalm
platforms:
  - linux
  - macos
  - windows
languages:
  - php
---

### 導入

```sh
composer require --dev vimeo/psalm
```

設定ファイル（psalm.xml）を作成

```sh
vendor/bin/psalm --init
```

### よく使うコマンド

解析

```sh
vendor/bin/psalm
```

テイント解析（SQL インジェクションや XSS の経路を検出）

```sh
vendor/bin/psalm --taint-analysis
```

不足している戻り値の型を自動で追記（差分だけ表示）

```sh
vendor/bin/psalm --alter --issues=MissingReturnType --dry-run
```
