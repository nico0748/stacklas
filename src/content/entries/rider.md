---
name:
  en: JetBrains Rider
aliases:
  - Rider
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:rider/rider-original.svg
summary:
  ja: JetBrainsのクロスプラットフォーム.NET統合開発環境。ReSharperのコード解析とIntelliJプラットフォームを組み合わせ、C#・F#・ASP.NET Core・Blazor・.NET MAUI・WPFの開発、デバッガ、プロファイラ、テストを扱う。UnityとUnreal Engineのゲーム開発でも定番。Windows以外でもVisual Studio並みの.NET開発ができる。2024年から非商用利用は無料で、商用はサブスクリプション。プロプライエタリ。
  en: Fast and powerful cross-platform .NET IDE.
useCases:
  - Mac や Linux で C# と .NET のアプリを本格的に開発したいとき
  - Unity や Unreal Engine のゲーム開発に IDE を使いたいとき
  - ReSharper のコード解析を軽快な IDE で使いたいとき
links:
  website: https://www.jetbrains.com/rider/
  docs: https://www.jetbrains.com/help/rider/
license: Proprietary（非商用は無料）
platforms:
  - linux
  - macos
  - windows
languages:
  - csharp
relations:
  alternatives:
    - visual-studio
  pairs:
    - aspnet-core
    - nuget
---

### キーマップ

Visual Studio・ReSharper・IntelliJ 風のキー配置から選べる

```text
設定 → キーマップ → Visual Studio / ReSharper / IntelliJ
```

### 共通ショートカット（どのキーマップでも）

どこでも検索 / 修正候補（インテンション）

```text
Shift Shift / Alt+Enter (Option+Enter)
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
rider MySolution.sln
rider diff old.txt new.txt
```
