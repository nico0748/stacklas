---
name:
  en: Visual Studio
aliases:
  - VS
  - Visual Studio 2026
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:visualstudio/visualstudio-original.svg
summary:
  ja: Microsoftの統合開発環境（Windows用）。C#・.NET・C++の開発、デバッガ、プロファイラ、デザイナー、テスト、Git連携を1つにまとめ、ASP.NET Core・WPF・WinForms・.NET MAUI・Unreal/Unityのゲーム開発などで使われる。最新版はVisual Studio 2026で、GitHub Copilotを統合。個人・小規模チーム・OSS向けの無料版Communityと、有料のProfessional・Enterpriseがある。Mac版は2024年に終了。
  en: The comprehensive IDE for .NET and C++ developers on Windows.
useCases:
  - Windows で C# や .NET の本格的なアプリを開発したいとき
  - WPF や WinForms のデスクトップアプリをデザイナーで作りたいとき
  - C++ のネイティブアプリをプロファイラ付きでデバッグしたいとき
links:
  website: https://visualstudio.microsoft.com/
  docs: https://learn.microsoft.com/visualstudio/
license: Proprietary
platforms:
  - windows
languages:
  - csharp
  - cpp
relations:
  pairs:
    - msbuild
    - nuget
    - github-copilot
---

### デバッグ

デバッグ開始 / デバッグなしで実行 / ブレークポイント切り替え

```text
F5 / Ctrl+F5 / F9
```

ステップオーバー / ステップイン / ステップアウト

```text
F10 / F11 / Shift+F11
```

### 編集・ビルド

ソリューションをビルド / クイックアクション（修正候補）/ 名前の変更

```text
Ctrl+Shift+B / Ctrl+. / Ctrl+R, Ctrl+R
```

すべてを検索（ファイル・型・メンバー）

```text
Ctrl+T
```
