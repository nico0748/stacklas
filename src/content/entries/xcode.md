---
name:
  en: Xcode
aliases:
  - xcodebuild
  - xcrun
category:
  main: devtools
  sub: editor
tags:
  - gui
  - cli
icon: devicon:xcode/xcode-original.svg
summary:
  ja: AppleのmacOS用統合開発環境。iOS・iPadOS・macOS・watchOS・tvOS・visionOS向けアプリをSwift・SwiftUI・Objective-Cで開発し、シミュレータ、Instruments（性能解析）、Interface Builder、署名・App Store提出までを扱う。Apple製OS向けアプリの配布には事実上必須。Xcode 26でChatGPT・Claudeなどを使うコーディング支援、26.3からClaude AgentやCodexを使うエージェント型コーディングに対応。Mac App Storeから無料で入手でき、プロプライエタリ。
  en: Apple's IDE for building apps for all Apple platforms.
useCases:
  - Swift と SwiftUI で iPhone アプリを開発したいとき
  - Apple 製 OS 向けアプリを App Store に提出したいとき
  - Instruments でアプリのメモリや性能を解析したいとき
links:
  website: https://developer.apple.com/xcode/
  docs: https://developer.apple.com/documentation/xcode
license: Proprietary (free)
platforms:
  - macos
languages:
  - swift
  - c
  - cpp
relations:
  pairs:
    - swift
    - swiftui
    - swift-package-manager
---

### コマンドラインツール

Command Line Tools のインストール / 使う Xcode の切り替え

```sh
xcode-select --install
sudo xcode-select -s /Applications/Xcode.app
```

ビルド・テスト（スキームと実行先を指定）

```sh
xcodebuild -scheme MyApp -destination 'platform=iOS Simulator,name=iPhone 17' build
xcodebuild -scheme MyApp -destination 'platform=iOS Simulator,name=iPhone 17' test
```

シミュレータの一覧 / 起動

```sh
xcrun simctl list devices
xcrun simctl boot "iPhone 17"
```

### ショートカット

実行 / ビルド / テスト / ファイル・シンボルを開く

```text
Cmd+R / Cmd+B / Cmd+U / Cmd+Shift+O
```
