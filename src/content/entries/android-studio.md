---
name:
  en: Android Studio
aliases:
  - studio
category:
  main: devtools
  sub: editor
tags:
  - gui
icon: devicon:androidstudio/androidstudio-original.svg
summary:
  ja: GoogleのAndroid公式統合開発環境。JetBrainsのIntelliJプラットフォームをベースに、Kotlin・Java・Jetpack Composeの編集とプレビュー、Gradleビルド、エミュレータ、Layout Inspector、プロファイラ、Play向けのビルド署名を備える。AIアシスタント・エージェントのGemini in Android Studioを内蔵。無料で使える（ソースの大部分はApache-2.0）。
  en: The official IDE for Android app development.
useCases:
  - Kotlin と Jetpack Compose で Android アプリを開発したいとき
  - エミュレータで複数の Android 端末の表示を確認したいとき
  - Google Play に公開する署名付きビルドを作りたいとき
links:
  website: https://developer.android.com/studio
  docs: https://developer.android.com/studio/intro
license: Freeware（ソースの大部分は Apache-2.0）
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - kotlin
relations:
  pairs:
    - kotlin
    - jetpack-compose
    - gradle
---

### コマンドライン（プロジェクト直下）

デバッグ版をビルド / 端末にインストール

```sh
./gradlew assembleDebug
./gradlew installDebug
```

### エミュレータと端末

AVD の一覧と起動 / 接続端末の確認

```sh
emulator -list-avds
emulator -avd Pixel_9_API_36
adb devices
```

SDK パッケージの一覧

```sh
sdkmanager --list
```

### ショートカット（Windows/Linux。macOS は括弧内）

実行 / どこでも検索 / クイックフィックス

```text
Shift+F10 (Ctrl+R) / Shift Shift / Alt+Enter (Option+Enter)
```
