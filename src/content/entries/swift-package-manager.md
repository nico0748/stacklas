---
name:
  en: Swift Package Manager
aliases:
  - SwiftPM
  - SPM
  - Package.swift
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:swift/swift-original.svg
summary:
  ja: Swift公式のパッケージマネージャ兼ビルドツール。Package.swiftに依存とターゲットを書き、swift build／swift testでビルド・テストする。Xcodeにも統合されており、CocoaPodsの読み取り専用化を受けてiOSライブラリの配布先の主流になっている。
  en: The Package Manager for the Swift Programming Language.
useCases:
  - iOSアプリに外部のSwiftライブラリを追加したいとき
  - 自作のSwiftライブラリをパッケージとして配布したいとき
  - CocoaPodsからの依存管理の移行先が必要なとき
links:
  website: https://www.swift.org/documentation/package-manager/
  repo: https://github.com/swiftlang/swift-package-manager
sources:
  github: swiftlang/swift-package-manager
platforms:
  - linux
  - macos
  - windows
languages:
  - swift
relations:
  alternatives:
    - cocoapods
  pairs:
    - swift
---

### よく使うコマンド

新規作成 / ビルド / 実行 / テスト

```sh
swift package init --type executable
swift build
swift run
swift test
```

依存を追加 / 解決 / 更新

```sh
swift package add-dependency https://github.com/apple/swift-argument-parser --from 1.5.0
swift package resolve
swift package update
```

### Package.swift の例

```swift
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "MyTool",
    dependencies: [
        .package(url: "https://github.com/apple/swift-argument-parser", from: "1.5.0"),
    ],
    targets: [
        .executableTarget(
            name: "MyTool",
            dependencies: [.product(name: "ArgumentParser", package: "swift-argument-parser")]
        ),
    ]
)
```
