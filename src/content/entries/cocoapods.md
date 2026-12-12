---
name:
  en: CocoaPods
aliases:
  - pod
  - Podfile
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: si:cocoapods
summary:
  ja: Ruby製のiOS/macOSアプリ向け依存関係マネージャ。Podfileにライブラリを書き、pod installでXcodeのワークスペースに組み込む。2026年12月2日に公開リポジトリ（Specs/trunk）が恒久的に読み取り専用になり、既存のPodは引き続き入れられるが新しいPodやバージョンは公開されない。新規プロジェクトではSwift Package Managerへの移行が推奨される。
  en: The Cocoa Dependency Manager.
useCases:
  - CocoaPodsで依存を管理している既存のiOSアプリを保守するとき
  - Swift Package Managerに未対応の既存ライブラリを使い続けたいとき
  - PodfileからSwift Package Managerへの移行を計画するとき
links:
  website: https://cocoapods.org/
  repo: https://github.com/CocoaPods/CocoaPods
  docs: https://guides.cocoapods.org/
sources:
  github: CocoaPods/CocoaPods
platforms:
  - macos
languages:
  - ruby
  - swift
relations:
  pairs:
    - swift
    - react-native
    - flutter
---

### Podfile

```ruby
platform :ios, '15.0'

target 'MyApp' do
  use_frameworks!
  pod 'Alamofire', '~> 5.9'
end
```

### よく使うコマンド

インストール / Podfile を作る

```sh
brew install cocoapods
pod init
```

依存を入れる（以後は .xcworkspace を開く） / 更新

```sh
pod install
pod outdated
pod update Alamofire
```
