---
name:
  en: Swift
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:swift/swift-original.svg
summary:
  ja: Appleが開発した型安全な言語。iOS・macOSアプリ開発の標準で、サーバーサイドやLinuxでも動作する。
  en: Apple's safe, fast language for Apple platforms.
useCases:
  - iPhoneやMac向けのネイティブアプリを作りたいとき
  - SwiftUIで宣言的にApple製品向けのUIを書きたいとき
  - iOSアプリと同じ言語でサーバーサイドも書きたいとき
links:
  website: https://www.swift.org/
  repo: https://github.com/swiftlang/swift
  docs: https://www.swift.org/documentation/
sources:
  github: swiftlang/swift
platforms:
  - macos
  - linux
  - windows
  - ios
languages:
  - swift
---

### Swift Package Manager

パッケージを作成

```sh
swift package init --type executable
```

ビルドして実行

```sh
swift run
```

テスト

```sh
swift test
```
