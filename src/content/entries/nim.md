---
name:
  en: Nim
aliases:
  - nimlang
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:nim/nim-original.svg
summary:
  ja: Pythonに似たインデントベースの構文で書け、C・C++・JavaScriptに変換してから実行ファイルを作る静的型付き言語。ネイティブ並みの速度と強力なマクロを両立し、CLIツールやゲーム、組み込みなどで使われる。2026年10月のNim 2.4では、並列のインクリメンタルビルド（--ic:on）や、kind用のenumを別に書かずに済む簡潔な直和型の記法が入った。
  en: A statically typed compiled language that combines Python-like syntax with C-level performance.
useCases:
  - Pythonのような構文でネイティブ速度のCLIツールを作りたいとき
  - C・C++・JavaScriptへの変換を使って小さな実行ファイルを配りたいとき
  - 強力なマクロで定型コードを減らしたいとき
links:
  website: https://nim-lang.org/
  repo: https://github.com/nim-lang/Nim
  docs: https://nim-lang.org/documentation.html
sources:
  github: nim-lang/Nim
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
version: 2.4.2
license: MIT
platforms:
  - linux
  - macos
  - windows
languages:
  - nim
relations:
  alternatives:
    - python
    - go
---

### インストールと確認

choosenim（公式のバージョン管理ツール）で安定版を入れて切り替え

```sh
choosenim stable
choosenim 2.4.2
nim --version
```

### 実行とビルド

コンパイルしてすぐ実行

```sh
nim r main.nim
```

最適化ビルド（-d:danger は実行時チェックも外す）

```sh
nim c -d:release main.nim
nim c -d:danger --opt:speed main.nim
```

JavaScript・C++ に出力

```sh
nim js -d:nodejs -r main.nim
nim cpp -r main.nim
```

### nimble でパッケージ管理

プロジェクトの作成・依存の追加・ビルド

```sh
nimble init myapp
nimble install jester
nimble build
nimble test
```
