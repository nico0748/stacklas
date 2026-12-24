---
name:
  en: Flutter
category:
  main: mobile
  sub: cross-platform
tags:
  - oss
  - framework
icon: devicon:flutter/flutter-original.svg
summary:
  ja: Googleが開発したクロスプラットフォームUIフレームワーク。Dartで書いたコードからiOS・Android・Web・デスクトップアプリを作れる。
  en: Google's cross-platform UI toolkit (Dart).
useCases:
  - 1つのコードでiOSとAndroidのアプリを作りたいとき
  - 独自デザインのUIを各プラットフォームでそろえたいとき
  - モバイルとWeb・デスクトップを同じコードベースで作りたいとき
links:
  website: https://flutter.dev/
  repo: https://github.com/flutter/flutter
  docs: https://docs.flutter.dev/
sources:
  github: flutter/flutter
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - ios
  - android
  - web
  - linux
  - macos
  - windows
languages:
  - dart
relations:
  alternatives:
    - react-native
---

### よく使うコマンド

環境チェック

```sh
flutter doctor
```

プロジェクト作成

```sh
flutter create my_app
```

実行（接続端末/シミュレータ）

```sh
flutter run
```

パッケージ追加

```sh
flutter pub add http
```

リリースビルド

```sh
flutter build apk
flutter build ios
```
