---
name:
  en: Blazor
aliases:
  - blazor
  - Blazor WebAssembly
  - Blazor Server
category:
  main: web
  sub: frontend
tags:
  - oss
  - framework
icon: devicon:blazor/blazor-original.svg
summary:
  ja: ASP.NET Coreに含まれる、C#とRazorでWeb UIを作るフレームワーク。コンポーネントをサーバー側（SignalR経由）でもWebAssemblyでブラウザ内でも動かせ、ページ単位で描画モードを選べる。JavaScriptを書かずに.NETでフロントエンドまで作りたい場合の定番。
  en: Build interactive web UIs using C# instead of JavaScript.
useCases:
  - JavaScript を書かずに C# でフロントエンドまで作りたいとき
  - 既存の .NET 資産を活かして社内向け Web アプリを作りたいとき
  - WebAssembly で C# のコードをブラウザで動かしたいとき
links:
  website: https://dotnet.microsoft.com/apps/aspnet/web-apps/blazor
  repo: https://github.com/dotnet/aspnetcore
  docs: https://learn.microsoft.com/aspnet/core/blazor/
license: MIT
platforms:
  - web
languages:
  - csharp
relations:
  alternatives:
    - react
    - angular
---

### プロジェクト作成

```sh
dotnet new blazor -o BlazorApp
cd BlazorApp
dotnet watch
```

ブラウザだけで動くスタンドアロン WebAssembly 版

```sh
dotnet new blazorwasm -o BlazorWasmApp
```

### コンポーネント（.razor）

```razor
@page "/counter"
@rendermode InteractiveServer

<p>Current count: @currentCount</p>
<button class="btn btn-primary" @onclick="IncrementCount">Click me</button>

@code {
    private int currentCount = 0;
    private void IncrementCount() => currentCount++;
}
```
