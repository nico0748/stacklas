---
name:
  en: RustRover
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:jetbrains/jetbrains-original.svg
summary:
  ja: JetBrainsのRust向け統合開発環境（2024年に正式版）。マクロ展開を含む補完・リファクタリング・型推論の表示、Cargoの実行とテスト、デバッガ、Clippy・rustfmt連携、Web・データベースのツールを備える。従来のIntelliJ Rustプラグインの後継。非商用利用は無料で、商用はサブスクリプション。プロプライエタリ（アイコンはJetBrainsのロゴ）。
  en: A powerful IDE for Rust.
useCases:
  - Rust のマクロ展開や型を確認しながら開発したいとき
  - Cargo のテストやデバッガを IDE で統合して使いたいとき
  - IntelliJ Rust プラグインから専用 IDE へ移行したいとき
links:
  website: https://www.jetbrains.com/rust/
  docs: https://www.jetbrains.com/help/rust/
license: Proprietary（非商用は無料）
platforms:
  - linux
  - macos
  - windows
languages:
  - rust
relations:
  alternatives:
    - vscode
    - zed
  pairs:
    - rust
    - cargo
    - clippy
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

### Rust 向けの操作

Cargo コマンドを実行（Run Anything で cargo test など）/ マクロを展開して表示

```text
Ctrl Ctrl → cargo test / Alt+Enter → Show recursive macro expansion
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
rustrover .
rustrover diff old.txt new.txt
```
