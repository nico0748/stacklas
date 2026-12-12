---
name:
  en: RubyMine
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:rubymine/rubymine-original.svg
summary:
  ja: JetBrainsのRuby・Ruby on Rails向け統合開発環境。Rubyの補完・リファクタリング・型推論（RBS対応）、Railsのモデル・ビュー・コントローラ間の移動、Bundler・Rake、RSpec・Minitest、デバッガ、RuboCop連携を備える。2025年から非商用利用は無料で、商用はサブスクリプション。プロプライエタリ。
  en: The Ruby on Rails IDE.
useCases:
  - Rails アプリのモデルやビュー間を素早く移動しながら開発したいとき
  - RSpec や Minitest を IDE から実行・デバッグしたいとき
  - Ruby のコードを型推論付きで安全にリファクタリングしたいとき
links:
  website: https://www.jetbrains.com/ruby/
  docs: https://www.jetbrains.com/help/ruby/
license: Proprietary（非商用は無料）
platforms:
  - linux
  - macos
  - windows
languages:
  - ruby
relations:
  alternatives:
    - vscode
  pairs:
    - rails
    - bundler
    - rubocop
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

### Rails 向けの操作

関連ファイル（モデル・コントローラ・ビュー・テスト）へ移動 / Rake タスクを実行

```text
Ctrl+Alt+Home (Ctrl+Cmd+Up) / Ctrl Ctrl → rake db:migrate
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
rubymine .
rubymine diff old.txt new.txt
```
