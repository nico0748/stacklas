---
name:
  en: MSBuild
aliases:
  - Microsoft Build Engine
  - dotnet build
category:
  main: devtools
  sub: task-runner
tags:
  - oss
  - cli
icon: devicon:msbuild/msbuild-original.svg
summary:
  ja: Microsoftの.NET・Visual Studio用ビルドエンジン。.csprojや.vcxproj、.slnなどのXMLプロジェクトファイルに書かれたターゲットとタスクを実行する。dotnet buildやVisual Studioのビルドも内部ではMSBuildが動いており、独自のターゲットを追加してビルド前後の処理も書ける。
  en: The Microsoft Build Engine is a platform for building applications.
useCases:
  - .NETやVisual Studioのプロジェクトをコマンドラインでビルドしたいとき
  - csprojにビルド前後の独自処理を追加したいとき
  - CIサーバーでC++のvcxprojやslnをビルドしたいとき
links:
  repo: https://github.com/dotnet/msbuild
  docs: https://learn.microsoft.com/visualstudio/msbuild/msbuild
sources:
  github: dotnet/msbuild
platforms:
  - linux
  - macos
  - windows
languages:
  - csharp
  - cpp
relations:
  pairs:
    - nuget
---

### ビルド

dotnet CLI から（中身は MSBuild）

```sh
dotnet build -c Release
dotnet msbuild -t:Clean
```

Visual Studio の開発者コマンドプロンプトから（並列ビルド・バイナリログ付き）

```powershell
msbuild MyApp.sln /p:Configuration=Release /m /bl
```

### 独自ターゲットの例（.csproj）

ビルド後にメッセージを出し、ファイルをコピーする

```xml
<Target Name="CopyConfig" AfterTargets="Build">
  <Message Text="Copying config to $(OutDir)" Importance="high" />
  <Copy SourceFiles="appsettings.local.json" DestinationFolder="$(OutDir)" />
</Target>
```
