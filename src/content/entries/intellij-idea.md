---
name:
  en: IntelliJ IDEA
aliases:
  - IntelliJ
  - idea
  - IntelliJ IDEA Ultimate
  - IntelliJ IDEA Community Edition
category:
  main: devtools
  sub: editor
tags:
  - gui
  - freemium
icon: devicon:intellij/intellij-original.svg
summary:
  ja: JetBrainsのJava・Kotlin向け統合開発環境で、同社IDE群の土台（IntelliJプラットフォーム）。高度なコード補完・リファクタリング・静的解析、Maven・Gradle、デバッガ、テスト、Git、データベースツールを備え、有料機能としてSpring・Jakarta EE・Web開発などのフレームワーク支援がある。2025年に無料のCommunity Editionと有料のUltimateを1つの配布に統合し、基本機能は無料、高度な機能はサブスクリプション。JetBrains AI（AIアシスタント・Junie）を統合。プラットフォームのコアはApache-2.0のOSS。
  en: The IDE for Java and Kotlin developers.
useCases:
  - Java や Kotlin のプロジェクトを強力な補完と解析で開発したいとき
  - Spring Boot アプリを IDE の支援付きで開発したいとき
  - 大規模な Java コードを安全にリファクタリングしたいとき
links:
  website: https://www.jetbrains.com/idea/
  repo: https://github.com/JetBrains/intellij-community
  docs: https://www.jetbrains.com/help/idea/
license: Proprietary（無料のコア機能あり。プラットフォームは Apache-2.0）
platforms:
  - linux
  - macos
  - windows
languages:
  - java
  - kotlin
relations:
  alternatives:
    - eclipse
    - vscode
  pairs:
    - kotlin
    - gradle
    - maven
    - spring-boot
---

### 共通ショートカット（Windows/Linux。macOS は括弧内）

どこでも検索 / アクションを検索 / 修正候補（インテンション）

```text
Shift Shift / Ctrl+Shift+A (Cmd+Shift+A) / Alt+Enter (Option+Enter)
```

宣言へ移動 / 名前の変更 / コードの整形

```text
Ctrl+B (Cmd+B) / Shift+F6 / Ctrl+Alt+L (Cmd+Option+L)
```

### 実行・ビルド

現在のファイル（main・テスト）を実行 / 直前の構成を実行 / プロジェクトをビルド

```text
Ctrl+Shift+F10 (Ctrl+Shift+R) / Shift+F10 (Ctrl+R) / Ctrl+F9 (Cmd+F9)
```

### シェルから開く

Toolbox App の「シェルスクリプト」設定などでコマンドを用意したあと

```sh
idea .
idea diff old.txt new.txt
```
