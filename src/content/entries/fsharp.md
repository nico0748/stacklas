---
name:
  en: F#
aliases:
  - FSharp
  - F Sharp
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:fsharp/fsharp-original.svg
summary:
  ja: Microsoft ResearchのDon Syme氏らが開発した、.NET上で動く関数型ファーストの言語。強力な型推論と判別共用体による正確なデータモデリングが特徴で、金融の計算処理やデータ分析、業務ロジックの記述に使われる。C#のライブラリをそのまま使え、FableでJavaScriptにも変換できる。.NET SDKに同梱され、2026年11月の.NET 11とともにF# 11が出た。
  en: A functional-first, strongly typed language for .NET.
useCases:
  - .NET上で型推論の効いた関数型のコードを書きたいとき
  - 金融の計算やデータ分析のロジックを判別共用体で正確にモデリングしたいとき
  - C#のライブラリを使いながら簡潔なコードを書きたいとき
links:
  website: https://fsharp.org/
  repo: https://github.com/dotnet/fsharp
  docs: https://learn.microsoft.com/ja-jp/dotnet/fsharp/
sources:
  github: dotnet/fsharp
  versionFrom: none
version: "11"
license: MIT
platforms:
  - linux
  - macos
  - windows
  - web
languages:
  - fsharp
relations:
  pairs:
    - csharp
    - nuget
    - rider
    - vscode
  alternatives:
    - scala
---

### スクリプトと REPL

.fsx スクリプトを実行・F# Interactive（REPL）を起動

```sh
dotnet fsi script.fsx
dotnet fsi
```

REPL では式の最後に ;; を付けて評価する。スクリプトでは #r で NuGet パッケージを読み込める

```fsharp
#r "nuget: FSharp.Data"
open FSharp.Data
```

### プロジェクトの操作

F# のプロジェクトを作って実行・テスト

```sh
dotnet new console -lang F# -o MyApp
dotnet new classlib -lang F# -o MyLib
dotnet run --project MyApp
dotnet test
```

### 整形と解析

Fantomas でコードを整形（ローカルツールとして入れる）

```sh
dotnet new tool-manifest
dotnet tool install fantomas
dotnet fantomas .
```
