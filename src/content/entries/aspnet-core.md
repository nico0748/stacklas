---
name:
  en: ASP.NET Core
aliases:
  - aspnetcore
  - asp.net
  - Minimal API
  - ASP.NET Core MVC
category:
  main: web
  sub: backend
tags:
  - oss
  - framework
  - cli
icon: devicon:dotnetcore/dotnetcore-original.svg
summary:
  ja: Microsoftのクロスプラットフォームな.NET向けWebフレームワーク。Minimal API・MVC・Razor Pages・SignalR・gRPC・Blazorを含み、高い性能とEntity Framework Coreなど.NETエコシステムとの統合が特徴。旧来のWindows専用ASP.NET（.NET Framework）の後継。
  en: A cross-platform .NET framework for building modern cloud-based web applications.
links:
  website: https://dotnet.microsoft.com/apps/aspnet
  repo: https://github.com/dotnet/aspnetcore
  docs: https://learn.microsoft.com/aspnet/core/
sources:
  github: dotnet/aspnetcore
platforms:
  - linux
  - macos
  - windows
languages:
  - csharp
relations:
  pairs:
    - blazor
  alternatives:
    - spring-boot
---

### プロジェクト作成

```sh
dotnet new webapi -o MyApi
cd MyApi
dotnet watch
```

他のテンプレート（MVC / Razor Pages）

```sh
dotnet new mvc -o MyMvcApp
dotnet new webapp -o MyRazorApp
```

### Minimal API

`Program.cs`

```csharp
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/", () => "Hello World!");
app.MapGet("/users/{id:int}", (int id) => Results.Ok(new { id }));

app.Run();
```

### パッケージ追加

```sh
dotnet add package Microsoft.EntityFrameworkCore.Sqlite
```
