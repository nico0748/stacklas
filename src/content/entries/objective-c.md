---
name:
  en: Objective-C
aliases:
  - ObjC
  - Obj-C
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:objectivec/objectivec-plain.svg
summary:
  ja: CにSmalltalk風のメッセージ送信によるオブジェクト指向を加えた言語。NeXTを経てAppleの標準言語となり、Cocoa / Cocoa Touch（AppKit・UIKit）とともにmacOS・iOSアプリ開発を長く支えてきた。新規開発の主役はSwiftに移ったが、既存のアプリやフレームワークで今も多く使われ、同じプロジェクトの中でSwiftと相互に呼び出せる。
  en: A superset of C that adds Smalltalk-style messaging, used for Apple platform development.
useCases:
  - 既存のmacOSやiOSアプリのObjective-Cコードを保守したいとき
  - CocoaやUIKitの古いAPIを使ったコードを読み解きたいとき
  - Swiftと混在するプロジェクトで既存部分を呼び出したいとき
links:
  website: https://developer.apple.com/documentation/objectivec
  docs: https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/ProgrammingWithObjectiveC/Introduction/Introduction.html
version: "2.0"
platforms:
  - macos
  - ios
languages:
  - objective-c
relations:
  pairs:
    - xcode
    - cocoapods
  alternatives:
    - swift
---

### ビルドと実行

Xcode の Command Line Tools を入れて、Clang のバージョンを確認

```sh
xcode-select --install
clang --version
```

ARC を有効にし、Foundation をリンクしてビルド

```sh
clang -fobjc-arc -framework Foundation main.m -o main
./main
```

複数ファイルをまとめてビルド（AppKit を使う場合）

```sh
clang -fobjc-arc -framework Foundation -framework AppKit *.m -o app
```

### Xcode プロジェクトのビルド

コマンドラインからスキームを指定してビルド・テスト

```sh
xcodebuild -list
xcodebuild -scheme MyApp -configuration Release build
xcodebuild test -scheme MyApp -destination 'platform=iOS Simulator,name=iPhone 17'
```

### 静的解析

Clang Static Analyzer でメモリ管理や nil の扱いのミスを検出

```sh
xcodebuild analyze -scheme MyApp
clang --analyze -fobjc-arc main.m
```
