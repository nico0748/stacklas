---
name:
  en: Haxe
aliases:
  - HaxeFoundation
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:haxe/haxe-original.svg
summary:
  ja: 1 つのコードを JavaScript・C++・HashLink・JVM・Python・Lua・PHP などに変換して動かせる、静的型付けのクロスプラットフォーム言語。強力な型推論・enum とパターンマッチ・マクロを備え、Heaps や OpenFL などのエンジンを使ったインディーゲーム開発で特に使われる。安定版は 4.3 系で、次期メジャーの Haxe 5 はプレビュー版が公開されている。
  en: A cross-platform, statically typed language that compiles to many targets such as JavaScript, C++ and HashLink.
useCases:
  - 1つのコードをJavaScriptやC++など複数の環境向けに出力したいとき
  - HeapsやOpenFLでインディーゲームを複数のプラットフォームに出したいとき
  - マクロで定型コードを自動生成したいとき
links:
  website: https://haxe.org/
  repo: https://github.com/HaxeFoundation/haxe
  docs: https://haxe.org/manual/
sources:
  github: HaxeFoundation/haxe
  versionFrom: github
platforms:
  - linux
  - macos
  - windows
languages:
  - haxe
relations:
  pairs:
    - javascript
    - nodejs
  alternatives:
    - typescript
---

### コンパイルと実行

```sh
haxe --version
haxe --main Main --interp             # インタープリターで実行
haxe --main Main --js bin/main.js     # JavaScript
haxe --main Main --hl bin/main.hl     # HashLink（hl bin/main.hl で実行）
haxe --main Main --cpp bin/cpp        # C++ 経由でネイティブ実行ファイル
haxe --main Main --python bin/main.py # Python
haxe --main Main --jvm bin/main.jar   # JVM
```

### hxml でビルド設定をまとめる

```hxml
# build.hxml
--class-path src
--main Main
--library heaps
--dce full
--js bin/main.js
```

```sh
haxe build.hxml
```

### haxelib でライブラリ管理

```sh
haxelib install heaps          # ライブラリを入れる
haxelib git hxcpp https://github.com/HaxeFoundation/hxcpp
haxelib list                   # 入っているライブラリ
haxelib update
haxelib newrepo                # プロジェクト専用のライブラリ置き場を作る
```
