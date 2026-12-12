---
name:
  en: C#
aliases:
  - CSharp
  - C Sharp
  - .NET
  - dotnet
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:csharp/csharp-original.svg
summary:
  ja: Microsoftが開発した、.NET上で動く静的型付きの汎用言語。ASP.NET CoreのWebバックエンド、Windowsデスクトップ、Unityのゲーム開発などで広く使われ、毎年11月の.NETと同時に新バージョンが出る。2026年11月の.NET 11（STS）とともに出たC# 15では、union型や派生を同じアセンブリ内に限る閉じた階層が加わった。長期サポート版は.NET 10（C# 14）。
  en: A modern, type-safe, object-oriented language for .NET.
useCases:
  - ASP.NET CoreでWebバックエンドやAPIを作りたいとき
  - Unityでゲームを開発したいとき
  - Windowsのデスクトップアプリや業務ツールを作りたいとき
links:
  website: https://dotnet.microsoft.com/ja-jp/languages/csharp
  repo: https://github.com/dotnet/csharplang
  docs: https://learn.microsoft.com/ja-jp/dotnet/csharp/
sources:
  github: dotnet/csharplang
  versionFrom: none
version: "15"
license: MIT
platforms:
  - linux
  - macos
  - windows
  - ios
  - android
  - web
languages:
  - csharp
relations:
  pairs:
    - aspnet-core
    - blazor
    - dotnet-maui
    - nuget
    - visual-studio
    - rider
  alternatives:
    - java
---

### SDK とファイル実行

インストール済みの SDK とランタイムを確認

```sh
dotnet --version
dotnet --list-sdks
dotnet --info
```

.cs ファイル 1 つをプロジェクトなしで実行（.NET 10 以降）

```sh
dotnet run app.cs
```

ファイルの先頭にディレクティブを書くと、NuGet パッケージや SDK を指定できる

```csharp
#:package Humanizer@2.*
#:sdk Microsoft.NET.Sdk.Web
```

### プロジェクトとパッケージ

プロジェクトを作って実行・ホットリロード

```sh
dotnet new console -o MyApp
dotnet new webapi -o MyApi
dotnet run --project MyApp
dotnet watch --project MyApi
```

NuGet パッケージを追加・一覧・更新の確認

```sh
dotnet add package Serilog
dotnet list package --outdated
```

### テストと発行

テストを実行し、自己完結型・ネイティブ AOT で発行

```sh
dotnet test
dotnet publish -c Release -r linux-x64 --self-contained
dotnet publish -c Release -r linux-x64 -p:PublishAot=true
```

コードの整形とグローバルツールの導入

```sh
dotnet format
dotnet tool install -g dotnet-ef
```
