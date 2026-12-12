---
name:
  en: Visual Basic .NET
  ja: Visual Basic（VB.NET）
aliases:
  - VB.NET
  - VB
  - Visual Basic
category:
  main: languages
  sub: language
tags:
  - oss
icon: devicon:visualbasic/visualbasic-original.svg
summary:
  ja: 1991年のVisual Basicを源流とする、.NET上で動くMicrosoftの言語。英語に近い読みやすい構文が特徴で、Windowsフォームを使った社内向けの業務アプリなどで今も多く使われている。最新の.NETでもコンソール・ライブラリ・Windowsフォーム・WPFのアプリを作れるが、Microsoftの方針で新しい言語機能はほとんど追加されず、安定性と互換性を重視して保守されている（最新の言語バージョンは17.13）。
  en: An approachable, type-safe .NET language with a stable, English-like syntax.
useCases:
  - Windowsフォームで社内向けの業務アプリを作りたいとき
  - 既存のVB.NETの業務システムを保守したいとき
  - 読みやすい構文で.NETの業務ツールを手早く書きたいとき
links:
  website: https://learn.microsoft.com/ja-jp/dotnet/visual-basic/
  repo: https://github.com/dotnet/vblang
  docs: https://learn.microsoft.com/ja-jp/dotnet/visual-basic/language-reference/
sources:
  github: dotnet/vblang
  versionFrom: none
version: "17.13"
license: MIT
platforms:
  - windows
  - linux
  - macos
languages:
  - visual-basic
relations:
  pairs:
    - visual-studio
    - nuget
  alternatives:
    - csharp
---

### プロジェクトの作成と実行

VB のテンプレート一覧を確認し、コンソールアプリ・ライブラリを作る

```sh
dotnet new list --language VB
dotnet new console -lang VB -o MyApp
dotnet new classlib -lang VB -o MyLib
dotnet run --project MyApp
```

Windows フォーム・WPF のアプリ（実行は Windows のみ）

```sh
dotnet new winforms -lang VB -o MyForms
dotnet new wpf -lang VB -o MyWpf
```

### コンパイラーのオプション

.vbproj でプロジェクト全体に Option を設定する（新しいコードでは Strict を On に）

```xml
<PropertyGroup>
  <OptionStrict>On</OptionStrict>
  <OptionInfer>On</OptionInfer>
  <OptionExplicit>On</OptionExplicit>
</PropertyGroup>
```

ビルドとテスト

```sh
dotnet build -c Release
dotnet new mstest -lang VB -o MyApp.Tests
dotnet test
```
