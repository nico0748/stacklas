---
name:
  en: NuGet
aliases:
  - nuget.org
  - dotnet add package
category:
  main: devtools
  sub: package-manager
tags:
  - oss
  - cli
icon: devicon:nuget/nuget-original.svg
summary:
  ja: .NETの標準パッケージマネージャと公開レジストリ（nuget.org）。普段はdotnet CLIやVisual StudioからPackageReferenceとして依存を追加する。Directory.Packages.propsによるバージョンの一元管理（Central Package Management）にも対応。
  en: The package manager for .NET.
useCases:
  - .NETプロジェクトにnuget.orgのライブラリを追加したいとき
  - 複数の.NETプロジェクトのパッケージバージョンを一元管理したいとき
  - 自作の.NETライブラリをパッケージとして配布したいとき
links:
  website: https://www.nuget.org/
  repo: https://github.com/NuGet/NuGet.Client
  docs: https://learn.microsoft.com/nuget/
sources:
  github: NuGet/NuGet.Client
  tagPattern: '^v?(\d+\.\d+\.\d+)$'
platforms:
  - linux
  - macos
  - windows
languages:
  - csharp
---

### 依存関係（dotnet CLI）

パッケージを追加 / バージョン指定

```sh
dotnet add package Serilog
dotnet add package Newtonsoft.Json --version 13.0.3
```

復元 / 更新のあるパッケージを確認

```sh
dotnet restore
dotnet list package --outdated
```

.csproj に入る記述

```xml
<ItemGroup>
  <PackageReference Include="Serilog" Version="4.2.0" />
</ItemGroup>
```

### パッケージの作成と公開

```sh
dotnet pack -c Release
dotnet nuget push bin/Release/MyLib.1.0.0.nupkg --api-key "$NUGET_API_KEY" --source https://api.nuget.org/v3/index.json
```
