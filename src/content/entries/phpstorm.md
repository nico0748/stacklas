---
name:
  en: PhpStorm
category:
  main: devtools
  sub: editor
tags:
  - gui
  - paid
icon: devicon:phpstorm/phpstorm-original.svg
summary:
  ja: JetBrainsのPHP向け統合開発環境。PHPの補完・リファクタリング・静的検査に加え、Laravel・Symfony・WordPressの支援、Composer、PHPUnit・Pest、Xdebugによるデバッグ、PHPStan・Psalm連携、データベース・HTML/JavaScriptのツールを備える。有料のサブスクリプション製品。JetBrains AIを統合。
  en: The PHP IDE.
useCases:
  - Laravel や Symfony のプロジェクトを強力な補完で開発したいとき
  - Xdebug で PHP のステップ実行デバッグをしたいとき
  - PHPStan や Composer を IDE に統合して使いたいとき
links:
  website: https://www.jetbrains.com/phpstorm/
  docs: https://www.jetbrains.com/help/phpstorm/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
languages:
  - php
relations:
  alternatives:
    - vscode
  pairs:
    - composer
    - laravel
    - phpstan
---

### 共通ショートカット（Windows/Linux。macOS は括弧内）

どこでも検索 / アクションを検索 / 修正候補（インテンション）

```text
Shift Shift / Ctrl+Shift+A (Cmd+Shift+A) / Alt+Enter (Option+Enter)
```

宣言へ移動 / 名前の変更 / コードの整形

```text
Ctrl+B (Cmd+B) / Shift+F6 / Ctrl+Alt+L (Cmd+Option+L)
```

### PHP 向けの操作

Xdebug の接続待ち受けを切り替え（ツールバーの電話アイコン）/ Composer の依存を更新

```text
実行 → PHP デバッグ接続の待機を開始 / composer.json を開いて「Update」
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
phpstorm .
phpstorm diff old.txt new.txt
```
