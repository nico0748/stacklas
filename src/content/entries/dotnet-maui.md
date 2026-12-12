---
name:
  en: .NET MAUI
aliases:
  - MAUI
category:
  main: desktop
  sub: cross-platform
tags:
  - oss
  - framework
icon: devicon:dot-net/dot-net-original.svg
summary:
  ja: MicrosoftのC#製クロスプラットフォームUIフレームワーク。1つのコードベースでWindows・macOS・iOS・Androidアプリを作る。
  en: .NET Multi-platform App UI.
useCases:
  - C# 1つのコードでデスクトップとモバイルのアプリを作りたいとき
  - Xamarin.Forms のアプリを後継の環境へ移行したいとき
  - 既存の .NET 資産を使ってモバイルアプリを作りたいとき
links:
  website: https://dotnet.microsoft.com/apps/maui
  repo: https://github.com/dotnet/maui
  docs: https://learn.microsoft.com/dotnet/maui/
sources:
  github: dotnet/maui
platforms:
  - windows
  - macos
  - ios
  - android
languages:
  - csharp
relations:
  alternatives:
    - flutter
    - qt
---

### よく使うコマンド

ワークロードをインストール

```sh
dotnet workload install maui
```

プロジェクト作成

```sh
dotnet new maui -n MyApp
```
