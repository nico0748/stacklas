---
name:
  en: CLion
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:clion/clion-original.svg
summary:
  ja: JetBrainsのC・C++向け統合開発環境。CMake・Makefile・Meson・Bazelなどのプロジェクトを読み込み、clangdベースの補完・リファクタリング・静的解析（clang-tidy）、GDB・LLDBのデバッガ、組み込み開発（マイコン・RTOS）向け機能を備える。2025年から非商用利用は無料で、商用はサブスクリプション。プロプライエタリ。
  en: A cross-platform IDE for C and C++.
useCases:
  - CMake の C/C++ プロジェクトを IDE で快適に開発したいとき
  - マイコンや RTOS 向けの組み込み C 開発をデバッグしたいとき
  - Linux や macOS で JetBrains 製の C++ IDE を使いたいとき
links:
  website: https://www.jetbrains.com/clion/
  docs: https://www.jetbrains.com/help/clion/
license: Proprietary（非商用は無料）
platforms:
  - linux
  - macos
  - windows
languages:
  - c
  - cpp
relations:
  alternatives:
    - visual-studio
    - vscode
  pairs:
    - cmake
    - clang-tidy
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

### C/C++ 向けの操作

CMake プロジェクトを再読み込み / ビルド / ヘッダーとソースの切り替え

```text
ツール → CMake → CMake プロジェクトを再ロード / Ctrl+F9 (Cmd+F9) / Ctrl+Alt+Home (Ctrl+Cmd+Up)
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
clion .
clion diff old.txt new.txt
```
