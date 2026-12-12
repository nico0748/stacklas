---
name:
  en: GoLand
category:
  main: devtools
  sub: editor
tags:
  - gui
  - paid
icon: devicon:goland/goland-original.svg
summary:
  ja: JetBrainsのGo向け統合開発環境。型に基づく補完・リファクタリング・静的検査、Goモジュールの管理、go testの実行とカバレッジ、Delveによるデバッガ、gofmt・goimports・golangci-lint連携を備え、Web・データベース・Docker・Kubernetesのツールも含む。有料のサブスクリプション製品（学生・OSS向けの無料ライセンスあり）。JetBrains AIを統合。
  en: The complete IDE crafted for Go developers.
useCases:
  - Go の大規模なコードを型に基づいて安全にリファクタリングしたいとき
  - Delve のデバッガやテストカバレッジを IDE で使いたいとき
  - Go のバックエンドと DB・Docker を1つの IDE で扱いたいとき
links:
  website: https://www.jetbrains.com/go/
  docs: https://www.jetbrains.com/help/go/
license: Proprietary
platforms:
  - linux
  - macos
  - windows
languages:
  - go
relations:
  alternatives:
    - vscode
  pairs:
    - go
    - golangci-lint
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

### Go 向けの操作

カーソル位置のテスト・main を実行 / インターフェースの実装を生成

```text
Ctrl+Shift+F10 (Ctrl+Shift+R) / Ctrl+I (Ctrl+I)
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
goland .
goland diff old.txt new.txt
```
